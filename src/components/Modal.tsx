type ModalProps = {
  children?: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
}


const Modal = ({ children,isOpen, onClose }: ModalProps) => {
  return isOpen && (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-lg p-6 w-11/12 max-w-md">

        <div>
          {children}
        </div>
      </div>
    </div>
  )
}

export default Modal
