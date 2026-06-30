import "./globals.css";
import { Toaster } from "sonner";
import PlausibleProvider from "@/components/PlausibleProvider";
import Script from "next/script";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '27012055361810084');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=27012055361810084&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
      </head>
      <body className="antialiased">
        <PlausibleProvider />
        {children}
        
        {/* Customized Brutalist Toaster Setup */}
        <Toaster 
          position="top-right"
visibleToasts={1}
          toastOptions={{
            unstyled: true,
            classNames: {
              toast: "w-full flex items-center gap-3 p-4 bg-[#f0ede8] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] text-[#111111] font-['Space_Mono',_monospace] text-xs font-black uppercase tracking-wider rounded-none mb-2",
              success: "bg-[#fafac8] border-[#111111] text-[#111111]",
              error: "bg-[#ffccd5] border-[#111111] text-[#111111]",
              info: "bg-[#e0f2fe] border-[#111111] text-[#111111]",
              warning: "bg-[#ffedd5] border-[#111111] text-[#111111]",
            }
          }}
        />
      </body>
    </html>
  );
}