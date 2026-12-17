// Helper service for MetaMask (EIP-1193) and LabAssetManager Smart Contract interaction

export interface EthereumProvider {
  isMetaMask?: boolean;
  request: (args: { method: string; params?: any[] | Record<string, any> }) => Promise<any>;
  on?: (event: string, listener: (...args: any[]) => void) => void;
  removeListener?: (event: string, listener: (...args: any[]) => void) => void;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export interface WalletState {
  isInstalled: boolean;
  isConnected: boolean;
  address: string | null;
  chainId: string | null;
  networkName: string;
  balanceEth: string | null;
  rpcBlockNumber: number | null;
  contractDeployed: boolean | null;
  requireSignature: boolean;
}

export function getEthereumProvider(): EthereumProvider | null {
  if (typeof window !== 'undefined' && window.ethereum) {
    return window.ethereum;
  }
  return null;
}

export function getNetworkName(chainIdHex: string | null): string {
  if (!chainIdHex) return 'LabChain EVM Local Testnet';
  const normalized = chainIdHex.toLowerCase();
  switch (normalized) {
    case '0x1':
      return 'Ethereum Mainnet';
    case '0xaa36a7':
      return 'Sepolia Testnet';
    case '0x539':
      return 'Localhost / Ganache (1337)';
    case '0x7a69':
      return 'Hardhat Localhost (31337)';
    case '0x89':
      return 'Polygon Mainnet';
    case '0x13882':
      return 'Polygon Amoy Testnet';
    case '0x38':
      return 'BNB Smart Chain';
    default:
      return `EVM Network (${parseInt(normalized, 16) || normalized})`;
  }
}

export function formatWeiToEth(balanceHex: string): string {
  try {
    const wei = BigInt(balanceHex);
    const whole = wei / 10n ** 18n;
    const frac = (wei % 10n ** 18n) / 10n ** 14n;
    return `${whole.toString()}.${frac.toString().padStart(4, '0')} ETH`;
  } catch {
    return '0.0000 ETH';
  }
}

export async function connectMetaMaskWallet(): Promise<{
  success: boolean;
  message: string;
  address?: string;
  chainId?: string;
  balanceEth?: string;
  rpcBlockNumber?: number;
}> {
  const provider = getEthereumProvider();
  if (!provider) {
    return {
      success: false,
      message: 'Không phát hiện ví MetaMask trên trình duyệt. Hệ thống đang chạy ở chế độ LabChain EVM Local Testnet.'
    };
  }

  try {
    const accounts: string[] = await provider.request({ method: 'eth_requestAccounts' });
    if (!accounts || accounts.length === 0) {
      return { success: false, message: 'Người dùng chưa chọn tài khoản MetaMask nào.' };
    }

    const address = accounts[0];
    const [chainId, balanceHex, blockHex] = await Promise.all([
      provider.request({ method: 'eth_chainId' }),
      provider.request({ method: 'eth_getBalance', params: [address, 'latest'] }),
      provider.request({ method: 'eth_blockNumber' })
    ]);

    return {
      success: true,
      message: `Đã kết nối ví MetaMask: ${address.slice(0, 6)}...${address.slice(-4)}`,
      address,
      chainId,
      balanceEth: formatWeiToEth(balanceHex),
      rpcBlockNumber: parseInt(blockHex, 16) || 0
    };
  } catch (error: any) {
    if (error?.code === 4001) {
      return { success: false, message: 'Bạn đã từ chối yêu cầu kết nối MetaMask.' };
    }
    return {
      success: false,
      message: error?.message || 'Không thể kết nối với ví MetaMask.'
    };
  }
}

export async function inspectContractOnChain(contractAddress: string): Promise<{
  success: boolean;
  deployed: boolean;
  rpcBlockNumber?: number;
  chainId?: string;
  totalAssetsCall?: string;
  message: string;
}> {
  const provider = getEthereumProvider();
  if (!provider) {
    return {
      success: false,
      deployed: false,
      message: 'Chưa có MetaMask để kiểm tra RPC on-chain. Đang dùng sổ cái LabChain Local.'
    };
  }

  try {
    const [chainId, blockHex, code] = await Promise.all([
      provider.request({ method: 'eth_chainId' }),
      provider.request({ method: 'eth_blockNumber' }),
      provider.request({ method: 'eth_getCode', params: [contractAddress, 'latest'] })
    ]);

    const rpcBlockNumber = parseInt(blockHex, 16) || 0;
    const isDeployed = Boolean(code && code !== '0x' && code !== '0x0');

    let totalAssetsCall: string | undefined;
    if (isDeployed) {
      try {
        // totalAssets() selector = 0x5c372053 (or fallback safe eth_call)
        const raw = await provider.request({
          method: 'eth_call',
          params: [{ to: contractAddress, data: '0x5c372053' }, 'latest']
        });
        if (raw && raw !== '0x') {
          totalAssetsCall = BigInt(raw).toString();
        }
      } catch {
        // Ignore if contract ABI on that address doesn't implement totalAssets()
      }
    }

    return {
      success: true,
      deployed: isDeployed,
      rpcBlockNumber,
      chainId,
      totalAssetsCall,
      message: isDeployed
        ? `Phát hiện Smart Contract đã deploy trên ${getNetworkName(chainId)} (Khối RPC #${rpcBlockNumber}).`
        : `Địa chỉ hợp đồng chưa được deploy trên ${getNetworkName(chainId)} (hiện hỗ trợ ký xác thực EIP-191 qua MetaMask + lưu sổ cái LabChain).`
    };
  } catch (error: any) {
    return {
      success: false,
      deployed: false,
      message: error?.message || 'Lỗi khi kiểm tra trạng thái Smart Contract.'
    };
  }
}

export async function signPayloadWithMetaMask(
  address: string,
  payloadSummary: string
): Promise<{ success: boolean; signature?: string; message?: string }> {
  const provider = getEthereumProvider();
  if (!provider) {
    return { success: false, message: 'MetaMask chưa sẵn sàng.' };
  }

  try {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(payloadSummary);
    const hexMsg = '0x' + Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
    const signature: string = await provider.request({
      method: 'personal_sign',
      params: [hexMsg, address]
    });
    return { success: true, signature };
  } catch (error: any) {
    return {
      success: false,
      message: error?.code === 4001 ? 'Đã hủy ký xác thực MetaMask.' : (error?.message || 'Lỗi ký MetaMask.')
    };
  }
}
