// Przekazanie kontroli PLIKIEM – zapas, gdy aparat nie łapie kodu (słońce, pęknięta szybka).
// Plik zawiera te same teksty co kody QR (po jednym w linii), więc tablet przejmujący
// używa tego samego dekodera i tych samych zabezpieczeń co przy skanowaniu.
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { isNative } from './odoNative'

const fileName = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `ODO-przekazanie-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.txt`
}

/** Zapis i udostępnienie pliku (Quick Share, Bluetooth, kabel USB, komunikator). */
export async function shareHandoverFile(codes) {
  const name = fileName()
  const data = codes.join('\n') + '\n'
  if (!isNative) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([data], { type: 'text/plain' }))
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    return
  }
  const { uri } = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache, encoding: Encoding.UTF8 })
  await Share.share({ title: 'Przekazanie kontroli ODO', files: [uri], dialogTitle: 'Wyślij plik przekazania ODO' })
}

/** Tekst wybranego pliku → lista linii (kody). */
export async function readHandoverFile(file) {
  const text = await file.text()
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
}
