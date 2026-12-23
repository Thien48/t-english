import Link from "next/link";
import { DEFAULT_LOCALE } from "@/i18n/locale-cookie";
import { savedLocale } from "@/i18n/server-locale";
import styles from "./not-found.module.css";

const copy = {
  vi: { title: "Không tìm thấy trang", hint: "Đường dẫn này không còn hoặc đã gõ sai.", home: "Về trang chính" },
  en: { title: "Page not found", hint: "This address no longer exists or was mistyped.", home: "Go to the start page" },
  es: { title: "Página no encontrada", hint: "Esta dirección ya no existe o está mal escrita.", home: "Ir al inicio" },
  ja: { title: "ページが見つかりません", hint: "このアドレスは存在しないか、入力に誤りがあります。", home: "トップへ戻る" },
};

export default async function NotFound() {
  const locale = (await savedLocale()) ?? DEFAULT_LOCALE;
  const t = copy[locale];
  return <main className={styles.page} lang={locale}>
    <p className={styles.code}>404</p>
    <h1>{t.title}</h1>
    <p>{t.hint}</p>
    <Link href="/" prefetch={false}>{t.home}</Link>
  </main>;
}
