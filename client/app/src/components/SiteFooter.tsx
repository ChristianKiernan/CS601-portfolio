// Same markup and classes as the main pages' footer.
import Icon from './Icon';

const LINKS = [
  { href: 'mailto:clkiernan1@gmail.com', icon: 'mail', label: 'Email' },
  { href: 'https://github.com/ChristianKiernan', icon: 'github', label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/christian-kiernan-981269235/', icon: 'linkedin', label: 'LinkedIn' },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <p>Open to backend &amp; full-stack roles · Graduating Jan 2027</p>
        <ul className="social-links" role="list">
          {LINKS.map(({ href, icon, label }) => (
            <li key={icon}>
              <a href={href}>
                <Icon id={icon} className="icon icon-brand" />
                <span className="visually-hidden">{label}</span>
              </a>
            </li>
          ))}
        </ul>
        <p><small>&copy; {new Date().getFullYear()} Christian Kiernan</small></p>
      </div>
    </footer>
  );
}
