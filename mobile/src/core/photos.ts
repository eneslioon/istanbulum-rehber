import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from './store';
import type { UserPhoto } from './types';

const dir = () => new Directory(Paths.document, 'photos');
// The document directory's absolute path changes between app updates, so only file names are stored.
export const photoUri = (p: Pick<UserPhoto, 'file'>) => new File(dir(), p.file).uri;

export type AddPhotoResult = 'added' | 'canceled' | 'denied';

export async function addPhoto(placeId: string, source: 'camera' | 'library', caption = ''): Promise<AddPhotoResult> {
  if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return 'denied';
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
  const res = await (source === 'camera' ? ImagePicker.launchCameraAsync(opts) : ImagePicker.launchImageLibraryAsync(opts));
  if (res.canceled || !res.assets[0]) return 'canceled';
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const ext = res.assets[0].uri.split('.').pop()?.toLowerCase().match(/^[a-z]{3,4}$/)?.[0] ?? 'jpg';
  const file = `${id}.${ext}`;
  if (!dir().exists) dir().create({ intermediates: true });
  await new File(res.assets[0].uri).copy(new File(dir(), file));
  useApp.getState().addPhotoRecord({ id, placeId, file, caption: caption.trim(), createdAt: new Date().toISOString() });
  return 'added';
}

export function deletePhoto(p: UserPhoto) {
  const f = new File(dir(), p.file);
  if (f.exists) f.delete();
  useApp.getState().removePhotoRecord(p.id);
}
export function deleteAllPhotoFiles() {
  if (dir().exists) dir().delete();
}
