import { Dialog, type DialogProps } from '../Dialog/Dialog'

export interface DrawerProps extends Omit<DialogProps, 'placement' | 'size'> {
  side?: 'left' | 'right'
}

export const Drawer = ({ side = 'right', ...props }: DrawerProps) => (
  <Dialog {...props} placement={side} />
)
