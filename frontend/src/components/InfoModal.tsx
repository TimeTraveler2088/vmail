import { Modal } from './modal';
import Close from './icons/Close';
import React from 'react';

interface InfoModalProps {
  showModal: boolean;
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  title: string;
  children: React.ReactNode;
}

export function InfoModal({ showModal, setShowModal, title, children }: InfoModalProps) {
  return (
    <Modal showModal={showModal} setShowModal={setShowModal} theme="light">
      <div className="w-full max-h-[80vh] flex flex-col bg-white shadow-2xl md:max-w-3xl md:rounded-2xl md:border md:border-[#132b4c]/15 overflow-hidden">
        <div className="flex-shrink-0 flex items-center justify-center p-4 bg-[#f6faff] border-b border-[#132b4c]/10 relative">
          <h3 className="font-display text-xl font-bold text-[#0c1d36]">{title}</h3>
          <Close
            className="absolute top-4 right-4 h-6 w-6 text-[#526780] hover:text-[#0070dc] cursor-pointer transition-colors"
            onClick={() => setShowModal(false)}
            onPointerDown={(e) => e.stopPropagation()}
          />
        </div>
        <div className="flex-grow overflow-y-auto text-[#132b4c] p-6">
          <div className="text-[#132b4c]">{children}</div>
        </div>
      </div>
    </Modal>
  );
}
