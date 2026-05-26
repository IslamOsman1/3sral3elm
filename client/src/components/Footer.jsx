const facebookPageUrl = 'https://www.facebook.com/share/p/16qpVaGobb/'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <strong>عصر العلم</strong>
        <p>منصة معرفية للأخبار العلمية، الفيديوهات التعليمية، والمتابعات التقنية.</p>
      </div>
      <div className="footer-meta">
        <a href={facebookPageUrl} target="_blank" rel="noreferrer" className="footer-social-link">
          الصفحة الرسمية على فيسبوك
        </a>
        <p>© {new Date().getFullYear()} جميع الحقوق محفوظة</p>
      </div>
    </footer>
  )
}
