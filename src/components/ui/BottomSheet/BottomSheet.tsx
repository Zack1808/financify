import { Dialog, type DialogProps } from '../Dialog/Dialog'

export type BottomSheetProps = Omit<DialogProps, 'placement' | 'size'>

export const BottomSheet = (props: BottomSheetProps) => <Dialog {...props} placement="bottom" />
