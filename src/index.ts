// Bob: see README.md, and TOKENS.md for the CSS custom properties.
// Importing this module also loads the token stylesheets, so `import { Button } from '../ds'`
// is enough to get both the component and the variables it renders against.
import './styles.css';

export * from './types';

// core
export { Avatar, type AvatarProps, type AvatarTone } from './components/core/Avatar';
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './components/core/Button';
export { Card, type CardProps } from './components/core/Card';
export { CheckButton, type CheckButtonProps } from './components/core/CheckButton';
export { Chip, type ChipProps, type ChipTone } from './components/core/Chip';
export { Icon, type IconComponent, type IconProps, type IconSize, type IconSourceProps } from './components/core/Icon';
export { IconButton, type IconButtonProps, type IconButtonSize } from './components/core/IconButton';
export { Kbd, type KbdProps, type KbdSize } from './components/core/Kbd';
export { ProgressBar, type ProgressBarProps } from './components/core/ProgressBar';
export { SegToggle, type SegToggleProps } from './components/core/SegToggle';
export { StatusDot, type StatusDotProps, type StatusDotState, type StatusShape } from './components/core/StatusDot';
export { Tooltip, type TooltipDelay, type TooltipPlacement, type TooltipProps } from './components/core/Tooltip';

// forms
export { FormRow, type FormRowProps } from './components/forms/FormRow';
export { Input, type InputProps } from './components/forms/Input';
export { SearchInput, type SearchInputProps } from './components/forms/SearchInput';
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectContentProps,
  type SelectGroupProps,
  type SelectItemProps,
  type SelectLabelProps,
  type SelectProps,
  type SelectSeparatorProps,
  type SelectTriggerProps,
  type SelectValueProps,
} from './components/forms/Select';
export { Textarea, type TextareaProps } from './components/forms/Textarea';

// feedback
export { Modal, type ModalProps, type ModalSize } from './components/feedback/Modal';
export {
  ToastStack,
  createToastManager,
  useToastManager,
  type ToastManager,
  type ToastObject,
  type ToastOptions,
  type ToastStackProps,
  type ToastType,
  type ToastUpdateOptions,
  type UseToastManager,
} from './components/feedback/Toast';

// lists
export { ListRow, type ListRowProps } from './components/lists/ListRow';
export { NavRow, type NavRowProps } from './components/lists/NavRow';
export { SectionLabel, type SectionLabelProps } from './components/lists/SectionLabel';
