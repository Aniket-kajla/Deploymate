import { Button } from './Button';

export function ThemeToggle({ theme, onToggle }) {
  return (
    <Button type="button" variant="ghost" className="!px-3 !py-2 text-sm" onClick={onToggle} aria-label="Toggle theme">
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </Button>
  );
}
