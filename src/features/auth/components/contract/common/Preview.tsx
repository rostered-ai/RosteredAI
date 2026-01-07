import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas'
import { PreviewProps } from './types';

const Preview = ({ open, onClose, title, actions }: PreviewProps) => {
  return (
    <PrimaryOffCanvas
      title={title}
      open={open}
      onClose={onClose}
      width="xl"
      actions={actions}
    >
      <div>fff</div>
    </PrimaryOffCanvas>
  )
}

export default Preview