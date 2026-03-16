import { LoginPanel } from "@bedrock_org/passport";
import { CONFIG } from "@/lib/gameConstants";

interface BedrockAuthProps {
  onLoginSuccess: (token: string, refreshToken: string) => void;
}

export default function BedrockAuth({ onLoginSuccess: _onLoginSuccess }: BedrockAuthProps) {
  if (!CONFIG.tenantId || !CONFIG.subscriptionKey) {
    return (
      <div className="bg-[#CC2200]/20 border border-[#CC2200] rounded-md p-4 text-center max-w-md">
        <p className="font-special-elite text-[#CC2200] text-sm">
          Missing Bedrock credentials. Set VITE_BEDROCK_TENANT_ID and VITE_BEDROCK_SUBSCRIPTION_KEY.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[480px] mx-auto" data-testid="bedrock-auth-container">
      <LoginPanel
        title="Sign in to"
        logo="https://irp.cdn-website.com/e81c109a/dms3rep/multi/orange-web3-logo-v2a-20241018.svg"
        logoAlt="Orange Web3"
        showConnectWallet={false}
        features={{
          enableWalletConnect: false,
          enableAppleLogin: true,
          enableGoogleLogin: true,
          enableEmailLogin: true,
        }}
        panelClass="container p-2 md:p-8 rounded-2xl max-w-[480px] bg-black text-white"
        buttonClass="hover:border-orange-500 bg-white text-black"
        separatorTextClass="bg-black text-gray-400"
        separatorClass="bg-gray-600"
        linkRowClass="justify-center text-gray-300"
        headerClass="justify-center text-white"
      />
    </div>
  );
}
