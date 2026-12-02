/*
 * One icon from the shared sprite (public/icons.svg). Decorative: hidden from screen readers.
 * The main pages write "/icons.svg" and Vite adds the base; in JSX we add it ourselves.
 */
type IconProps = {
  id: string;
  className?: string;
};

export default function Icon({ id, className = 'icon' }: IconProps) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href={`${import.meta.env.BASE_URL}icons.svg#${id}`} />
    </svg>
  );
}
