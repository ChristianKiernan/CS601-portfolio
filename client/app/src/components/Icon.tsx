// One decorative icon from the shared sprite (public/icons.svg), hidden from screen readers.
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
