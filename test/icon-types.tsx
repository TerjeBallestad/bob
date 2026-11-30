// Type checks of Icon (npm run typecheck). A lucide-react icon fits Bob's IconComponent, so an
// app passes it with no cast. Each @ts-expect-error must fail to compile.
import { Inbox, type LucideIcon } from 'lucide-react';
import { Icon, type IconComponent } from '@terjeballestad/bob';

export const lucide: IconComponent = Inbox;
export const anyLucide = (i: LucideIcon): IconComponent => i;
export const nav = <Icon icon={Inbox} size="md" solid />;
export const named = <Icon icon={Inbox} label="Inbox" />;
// @ts-expect-error Bob's icon sizes are sm (14px) and md (16px).
export const big = <Icon icon={Inbox} size="lg" />;
// @ts-expect-error Icon takes the component, not an element.
export const element = <Icon icon={<Inbox />} />;
