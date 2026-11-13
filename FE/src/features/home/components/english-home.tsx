import Link from "next/link";
import { ArrowRight, BookOpenCheck, Radio, Sparkles } from "lucide-react";
import { getAdminProfile } from "@/features/auth/server";
import { learningSections } from "@/features/home/navigation";

export async function EnglishHome() {
  const profile = await getAdminProfile();
  return <>
    <section className="welcome-panel"><div><p className="eyebrow">TỔNG QUAN HỌC TẬP</p><h1>Chào mừng trở lại, {profile?.displayName || "bạn"} 👋</h1><p>Tiếp tục xây nền tảng tiếng Anh của bạn, từng bước nhỏ mỗi ngày.</p></div><div className="welcome-symbol"><Sparkles /></div></section>
    <section className="home-section"><div className="home-section-title"><div><p className="eyebrow">KHÓA HỌC ĐANG CÓ</p><h2>Bắt đầu học ngay</h2></div><span>1 khóa học</span></div>
      <div className="course-grid"><Link data-app-card="" className="course-card available" href="/home/ipa"><span className="course-icon"><Radio /></span><div><small>PHÁT ÂM · CƠ BẢN</small><h3>IPA Foundation</h3><p>Học nguyên âm, phụ âm với video YouTube, hướng dẫn, nghe mẫu và bài tập tương tác.</p><strong>8 nhóm · 44 âm <ArrowRight size={16} /></strong></div></Link></div>
    </section>
    <section className="home-section"><div className="home-section-title"><div><p className="eyebrow">KHÁM PHÁ</p><h2>Các khu vực học tập</h2></div></div>
      <div className="feature-card-grid">{learningSections.filter(item => item.slug !== "ipa" && item.slug !== "japanese").map(item => <Link href={`/home/${item.slug}`} key={item.slug} data-app-card="" className="feature-home-card"><span><item.icon /></span><h3>{item.label}</h3><p>{item.description}</p><small>{item.available ? "Bắt đầu" : "Sắp ra mắt"}</small></Link>)}</div>
    </section>
    <section className="learning-note"><BookOpenCheck /><div><strong>Học đúng phần đang sẵn sàng</strong><p>Tiến độ và lịch sử sẽ xuất hiện khi các module tương ứng được phát hành.</p></div></section>
  </>;
}
