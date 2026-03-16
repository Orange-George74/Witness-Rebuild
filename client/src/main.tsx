import { createRoot } from "react-dom/client";
import { BedrockPassportProvider } from "@bedrock_org/passport";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, createConfig, WagmiProvider } from "wagmi";
import { mainnet } from "wagmi/chains";
import App from "./App";
import "./index.css";

const wagmiConfig = createConfig({
  chains: [mainnet],
  transports: {
    [mainnet.id]: http(),
  },
});

const queryClient = new QueryClient();

const tenantId = import.meta.env.VITE_BEDROCK_TENANT_ID || "";
const subscriptionKey = import.meta.env.VITE_BEDROCK_SUBSCRIPTION_KEY || "";
const baseUrl = "https://api.bedrockpassport.com";
const authCallbackUrl = window.location.origin;

createRoot(document.getElementById("root")!).render(
  <WagmiProvider config={wagmiConfig}>
    <QueryClientProvider client={queryClient}>
      <BedrockPassportProvider
        baseUrl={baseUrl}
        tenantId={tenantId}
        subscriptionKey={subscriptionKey}
        authCallbackUrl={authCallbackUrl}
      >
        <App />
      </BedrockPassportProvider>
    </QueryClientProvider>
  </WagmiProvider>
);
