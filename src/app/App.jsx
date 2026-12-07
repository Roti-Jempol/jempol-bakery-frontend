import { BrowserRouter } from 'react-router-dom';
import { AlertCircle, AlertTriangle, Check, Info, X } from 'lucide-react';
import { Toaster } from 'sonner';
import { AuthProvider } from '../features/auth/AuthProvider';
import { ChatProvider } from '../features/chatbot/ChatProvider';
import AppRoutes from './AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ChatProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            closeButton
            duration={4000}
            offset={24}
            style={{ '--width': '400px' }}
            icons={{
              success: <Check className="h-[18px] w-[18px] stroke-[2.8]" aria-hidden="true" />,
              error: <AlertCircle className="h-[18px] w-[18px] stroke-[2.5]" aria-hidden="true" />,
              info: <Info className="h-[18px] w-[18px] stroke-[2.5]" aria-hidden="true" />,
              warning: <AlertTriangle className="h-[18px] w-[18px] stroke-[2.5]" aria-hidden="true" />,
              close: <X className="h-[18px] w-[18px] stroke-[2.5]" aria-hidden="true" />,
            }}
            toastOptions={{
              unstyled: true,
              closeButtonAriaLabel: 'Tutup notifikasi',
              classNames: {
                toast:
                  'flex w-full items-center gap-3 rounded-[14px] border-[1.5px] border-brown-dark bg-brown-dark px-5 py-4 font-sans text-[17px] font-bold leading-[1.4] text-cream-card shadow-float',
                success: '!bg-status-success !text-cream-card !border-brown-dark',
                error: '!bg-status-error !text-cream-card !border-brown-dark',
                info: '!bg-brown-dark !text-cream-card !border-brown-dark',
                warning: '!bg-honey !text-brown-darker !border-brown-dark',
                default: '!bg-brown-dark !text-cream-card !border-brown-dark',
                icon: 'order-1 inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-xs bg-[rgba(255,251,241,0.22)] text-current',
                content: 'order-2 min-w-0 flex-1',
                title: 'font-bold text-current',
                description: 'text-[14px] font-semibold text-current opacity-90',
                closeButton:
                  'order-3 inline-flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-xs border-0 bg-transparent text-current transition-colors hover:bg-[rgba(255,251,241,0.18)]',
              },
            }}
          />
        </ChatProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
