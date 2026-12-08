// shadcn/ui 기본 부품 — `pnpm dlx shadcn@latest add <name>` 으로 받고, 여기서 다시 내보낸다.
export { Alert, AlertDescription, AlertTitle } from './alert';
export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog';
export { Badge } from './badge';
export { Button } from './button';
export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card';
export { Empty, EmptyDescription } from './empty';
export { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from './field';
export { Input } from './input';
export { Label } from './label';
export { Separator } from './separator';
export { Spinner } from './spinner';
export { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
export { Textarea } from './textarea';
export { ToggleGroup, ToggleGroupItem } from './toggle-group';

// 이 사이트만의 조합 부품 — 위 기본 부품을 엮어 만든다.
export { AuthLayout } from './AuthLayout';
export { DeleteButton } from './DeleteButton';
export { EmptyBlock, ErrorBlock, FormError, LoadingBlock } from './Feedback';
export { InputField, TextAreaField } from './FormField';
export { Logo } from './Logo';
export { Page } from './Page';
export { PageHeading } from './PageHeading';
export { Poster } from './Poster';
export { StarInput } from './StarInput';
export { StarRow } from './StarRow';
