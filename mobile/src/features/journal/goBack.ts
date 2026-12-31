import { router } from 'expo-router';

/** Modals opened from a deep link have nothing to go back to. */
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
