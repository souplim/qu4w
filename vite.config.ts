import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { type Plugin, loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * 개발 서버에서 루트의 api/ 함수를 Vercel 처럼 돌린다.
 *
 * `vercel dev` 없이 `pnpm dev` 하나로 TMDB 검색까지 확인하기 위함이다.
 * 배포 환경에서는 쓰이지 않는다 — 거기서는 Vercel 이 api/ 를 직접 실행한다.
 * 요청·응답은 api/_lib/http.ts 가 선언한 좁은 모양만 흉내 낸다.
 */
function vercelApiDev(): Plugin {
  return {
    name: 'vercel-api-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const name = url.pathname.replace(/^\//, '');
        if (!/^[a-z-]+$/.test(name)) {
          res.statusCode = 404;
          res.end();
          return;
        }

        try {
          const mod = (await server.ssrLoadModule(`/api/${name}.ts`)) as {
            default: (request: unknown, response: unknown) => Promise<void>;
          };
          const response = {
            status(code: number) {
              res.statusCode = code;
              return response;
            },
            setHeader(key: string, value: string) {
              res.setHeader(key, value);
              return response;
            },
            json(body: unknown) {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(body));
            },
          };
          await mod.default(
            {
              method: req.method,
              headers: req.headers,
              query: Object.fromEntries(url.searchParams),
            },
            response,
          );
        } catch (error) {
          console.error(`[api-dev] /api/${name} 실행 실패`, error);
          res.statusCode = 500;
          res.end();
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // 서버 함수는 VITE_ 접두사 없는 비밀값(TMDB_READ_TOKEN)도 읽어야 하므로 전부 싣는다.
  // process.env 에만 들어가고 브라우저 번들에는 VITE_ 값만 실린다.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));

  return {
    plugins: [react(), tailwindcss(), vercelApiDev()],
    server: {
      // Supabase 의 Redirect URLs 에 이 주소를 등록해 둔다. 포트가 밀리면 가입 확인 링크가
      // 엉뚱한 곳으로 가므로, 이미 쓰이고 있으면 다른 포트로 넘어가지 않고 실패하게 한다.
      port: 5174,
      strictPort: true,
    },
    resolve: {
      alias: {
        '~': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks: {
            supabase: ['@supabase/supabase-js'],
          },
        },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'api/**/*.test.ts'],
      coverage: {
        provider: 'v8',
        // 순수 로직이 사는 곳만 센다. ui 와 Supabase 어댑터는 화면에서 확인한다.
        include: ['src/shared/lib/**', 'src/shared/config/supabaseUrl.ts', 'src/entities/*/model/**', 'src/entities/*/api/rows.ts', 'api/**'],
        exclude: ['**/*.test.ts', '**/index.ts'],
      },
    },
  };
});
