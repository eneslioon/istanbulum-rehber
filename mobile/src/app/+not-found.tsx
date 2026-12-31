import { router, Stack } from 'expo-router';
import { Button, EmptyState } from '@/components/ui';
import { useT } from '@/i18n';

export default function NotFound() {
  const { t } = useT();
  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <EmptyState icon="compass-outline" title={t('notFound')} action={<Button title={t('goHome')} onPress={() => router.replace('/')} />} />
    </>
  );
}
