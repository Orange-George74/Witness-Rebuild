import { useEffect, useRef, useState, useCallback } from "react";
import { CONFIG } from "@/lib/gameConstants";

interface BedrockAuthProps {
  onLoginSuccess: (token: string, refreshToken: string) => void;
}

export default function BedrockAuth({ onLoginSuccess }: BedrockAuthProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const onLoginRef = useRef(onLoginSuccess);
  onLoginRef.current = onLoginSuccess;

  useEffect(() => {
    const checkBedrockStorage = () => {
      const token =
        localStorage.getItem("bedrock:accessToken") ||
        sessionStorage.getItem("bedrock:accessToken");
      const refreshToken =
        localStorage.getItem("bedrock:refreshToken") ||
        sessionStorage.getItem("bedrock:refreshToken");

      if (token && refreshToken && mountedRef.current) {
        onLoginRef.current(token, refreshToken);
        return true;
      }
      return false;
    };

    const onStorage = (e: StorageEvent) => {
      if (
        e.key === "bedrock:accessToken" ||
        e.key === "passport-token" ||
        e.key === "accessToken"
      ) {
        checkBedrockStorage();
      }
    };

    window.addEventListener("storage", onStorage);

    const interval = setInterval(() => {
      checkBedrockStorage();
    }, 1000);

    return () => {
      window.removeEventListener("storage", onStorage);
      clearInterval(interval);
    };
  }, []);

  const loadBedrockSDK = useCallback(async () => {
    try {
      const versionRes = await fetch(
        `${CONFIG.bedrockBaseUrl}/api/v1/settings/version`,
        {
          headers: {
            "Ocp-Apim-Subscription-Key": CONFIG.subscriptionKey,
          },
        }
      );

      if (!versionRes.ok) throw new Error("Failed to fetch Bedrock version");

      const versionData = await versionRes.json();
      const { cdnUrl, cssUrl } = versionData;

      const w = window as any;
      if (!w.React) {
        w.React = (await import("react"));
      }
      if (!w.ReactDOM) {
        w.ReactDOM = (await import("react-dom"));
      }

      w.jsxRuntime = {
        jsx: w.React.createElement,
        jsxs: w.React.createElement,
        Fragment: w.React.Fragment,
      };

      if (cssUrl) {
        const existingCss = document.querySelector(`link[href="${cssUrl}"]`);
        if (!existingCss) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = cssUrl;
          document.head.appendChild(link);
        }
      }

      await new Promise<void>((resolve, reject) => {
        const existingScript = document.querySelector(`script[src="${cdnUrl}"]`);
        if (existingScript) {
          resolve();
          return;
        }
        const script = document.createElement("script");
        script.src = cdnUrl;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Bedrock JS"));
        document.head.appendChild(script);
      });

      if (!mountedRef.current) return;

      const Bedrock = w.Bedrock;
      if (!Bedrock) throw new Error("Bedrock SDK not found on window");

      if (containerRef.current) {
        const React = w.React;
        const ReactDOM = w.ReactDOM;

        const root = ReactDOM.createRoot
          ? ReactDOM.createRoot(containerRef.current)
          : null;

        const element = React.createElement(
          Bedrock.BedrockPassportProvider,
          {
            baseUrl: CONFIG.bedrockBaseUrl,
            tenantId: CONFIG.tenantId,
            subscriptionKey: CONFIG.subscriptionKey,
            authCallbackUrl: CONFIG.authCallbackUrl,
          },
          React.createElement(Bedrock.LoginPanel, {
            title: "Sign in to",
            logo: "https://irp.cdn-website.com/e81c109a/dms3rep/multi/orange-web3-logo-v2a-20241018.svg",
            logoAlt: "Orange Web3",
            showConnectWallet: false,
            features: {
              enableWalletConnect: false,
              enableAppleLogin: true,
              enableGoogleLogin: true,
              enableEmailLogin: true,
            },
            panelClass: "container p-2 md:p-8 rounded-2xl max-w-[480px] bg-black text-white",
            buttonClass: "hover:border-orange-500 bg-white text-black",
            separatorTextClass: "bg-black text-gray-400",
            separatorClass: "bg-gray-600",
            linkRowClass: "justify-center text-gray-300",
            headerClass: "justify-center text-white",
          })
        );

        if (root) {
          root.render(element);
        } else {
          ReactDOM.render(element, containerRef.current);
        }
      }

      setLoading(false);
    } catch (err: any) {
      console.error("Bedrock SDK load error:", err);
      if (mountedRef.current) {
        setError(err.message || "Failed to load login widget");
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    if (CONFIG.tenantId && CONFIG.subscriptionKey) {
      loadBedrockSDK();
    } else {
      setLoading(false);
      setError("Missing Bedrock credentials. Set VITE_BEDROCK_TENANT_ID and VITE_BEDROCK_SUBSCRIPTION_KEY.");
    }

    return () => {
      mountedRef.current = false;
    };
  }, [loadBedrockSDK]);

  return (
    <div className="flex flex-col items-center justify-center w-full" data-testid="bedrock-auth-container">
      {loading && (
        <div className="flex flex-col items-center gap-4 py-8">
          <div className="w-8 h-8 border-3 border-[#F5C800] border-t-transparent rounded-full animate-spin" />
          <p className="font-special-elite text-white text-sm tracking-wider">
            LOADING SECURE LOGIN...
          </p>
        </div>
      )}
      {error && (
        <div className="bg-[#CC2200]/20 border border-[#CC2200] rounded-md p-4 text-center max-w-md">
          <p className="font-special-elite text-[#CC2200] text-sm">{error}</p>
        </div>
      )}
      <div ref={containerRef} className="w-full max-w-[480px]" />
    </div>
  );
}
