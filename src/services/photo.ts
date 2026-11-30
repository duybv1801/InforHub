import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type PhotoResult = { ok: true; uri: string } | { ok: false; reason: 'denied' | 'canceled' | 'error' };

/**
 * Chụp ảnh hiện trường bằng camera (không cho chọn từ thư viện để đảm bảo ảnh chụp tại chỗ).
 * Trên mobile, ảnh được chép từ cache sang thư mục document để không bị hệ điều hành xoá.
 */
export async function takeEvidencePhoto(): Promise<PhotoResult> {
  try {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return { ok: false, reason: 'denied' };
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: 'images', quality: 0.5, exif: false });
    if (res.canceled || !res.assets?.[0]) return { ok: false, reason: 'canceled' };
    const asset = res.assets[0];
    if (Platform.OS === 'web') {
      // Web: blob URL chỉ sống trong phiên — chuyển sang data URL để lưu được
      return { ok: true, uri: await toDataUrl(asset.uri) };
    }
    return { ok: true, uri: persist(asset.uri) };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

function persist(cacheUri: string): string {
  // import động để bundle web không kéo expo-file-system (không hỗ trợ web)
  const { Directory, File, Paths } = require('expo-file-system') as typeof import('expo-file-system');
  const dir = new Directory(Paths.document, 'safety-photos');
  if (!dir.exists) dir.create({ intermediates: true });
  const src = new File(cacheUri);
  const ext = src.extension || '.jpg';
  const dest = new File(dir, `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}${ext}`);
  src.copySync(dest);
  return dest.uri;
}

async function toDataUrl(uri: string): Promise<string> {
  if (uri.startsWith('data:')) return uri;
  const blob = await (await fetch(uri)).blob();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}
