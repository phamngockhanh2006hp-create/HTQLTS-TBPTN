import React, { useState, useEffect } from 'react';
import { useBlockchain } from '../blockchain/blockchainContext';
import { 
  Cpu, 
  RotateCcw, 
  FileCode, 
  Check, 
  Copy, 
  CheckCircle2, 
  HelpCircle,
  Database,
  Wallet,
  Link2,
  Unplug,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

interface SettingsPageProps {
  onOpenContract?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onOpenContract }) => {
  const {
    network,
    contractAddress,
    blockNumber,
    resetToDefaults,
    wallet,
    connectWallet,
    disconnectWallet,
    verifyContractConnection,
    updateContractAddress
  } = useBlockchain();

  const [resetDone, setResetDone] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [copiedContract, setCopiedContract] = useState(false);
  const [contractInput, setContractInput] = useState(contractAddress);
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);
  const [isCheckingContract, setIsCheckingContract] = useState(false);
  const [contractCheckMessage, setContractCheckMessage] = useState<string | null>(null);

  useEffect(() => {
    setContractInput(contractAddress);
  }, [contractAddress]);

  const handleConfirmReset = () => {
    resetToDefaults();
    setShowResetConfirm(false);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  const copyContractAddr = () => {
    navigator.clipboard.writeText(contractAddress);
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2000);
  };

  const handleConnectWallet = async () => {
    setIsConnectingWallet(true);
    await connectWallet();
    setIsConnectingWallet(false);
  };

  const handleVerifyContract = async () => {
    setIsCheckingContract(true);
    const res = await verifyContractConnection();
    setContractCheckMessage(res.message);
    setIsCheckingContract(false);
  };

  const handleSaveContractAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateContractAddress(contractInput);
    if (res.success) {
      setContractCheckMessage(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Cài đặt hệ thống</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Cấu hình môi trường thử nghiệm Blockchain, kết nối ví MetaMask và quản lý trạng thái sổ cái LabChain
        </p>
      </div>

      {resetDone && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Đã đặt lại dữ liệu ban đầu thành công!</span>
        </div>
      )}

      {/* Blockchain Node Settings Card */}
      <div className="p-6 bg-white/95 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Thông số Blockchain Node (EVM Testnet)</h3>
              <p className="text-xs text-slate-500">Mạng thử nghiệm phục vụ bảo vệ đồ án Công nghệ Blockchain</p>
            </div>
          </div>
          <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Node Trực Tuyến
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <span className="text-slate-400 block mb-1">Mạng kết nối</span>
            <span className="font-semibold text-slate-800">{network}</span>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <span className="text-slate-400 block mb-1">Chiều cao khối hiện tại (Block Height)</span>
            <span className="font-mono font-bold text-slate-800 text-sm">
              #{blockNumber}
              {wallet.rpcBlockNumber ? ` (RPC #${wallet.rpcBlockNumber})` : ''}
            </span>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <span className="text-slate-400 block mb-1">Cơ chế đồng thuận (Consensus)</span>
            <span className="font-semibold text-slate-800">Proof of Authority (PoA - Quản trị viên phòng Lab)</span>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
            <span className="text-slate-400 block mb-1">Thời gian tạo khối (Block Time)</span>
            <span className="font-semibold text-slate-800">Tức thì khi ký giao dịch (Zero-latency instant finality)</span>
          </div>
        </div>

        {/* MetaMask & Web3 Connection Section */}
        <div className="p-4 bg-gradient-to-br from-amber-50/70 to-sky-50/60 rounded-xl border border-amber-200/70 space-y-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-800">Kết nối ví MetaMask (Web3 EIP-1193)</div>
                <div className="text-[11px] text-slate-500">
                  {wallet.isInstalled
                    ? wallet.isConnected
                      ? `Đã kết nối ví ${wallet.address} · Số dư: ${wallet.balanceEth || '0.0000 ETH'}`
                      : 'Trình duyệt đã cài MetaMask. Kết nối để ký xác thực EIP-191 và kiểm tra Smart Contract on-chain.'
                    : 'Chưa phát hiện tiện ích MetaMask trên trình duyệt hiện tại. Hệ thống tự động chạy chế độ LabChain Local Testnet.'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {wallet.isConnected ? (
                <button
                  type="button"
                  onClick={disconnectWallet}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-xl font-semibold transition-colors"
                >
                  <Unplug className="w-3.5 h-3.5" />
                  <span>Ngắt kết nối</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConnectWallet}
                  disabled={isConnectingWallet}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white rounded-xl font-semibold shadow-xs transition-colors"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>{isConnectingWallet ? 'Đang kết nối...' : 'Kết nối MetaMask'}</span>
                </button>
              )}
            </div>
          </div>

          {wallet.isConnected && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-amber-200/50">
              <div className="bg-white/80 px-3 py-2 rounded-lg border border-slate-200/70">
                <span className="text-[11px] text-slate-400 block">Địa chỉ ví</span>
                <span className="font-mono font-semibold text-slate-800 truncate block">{wallet.address}</span>
              </div>
              <div className="bg-white/80 px-3 py-2 rounded-lg border border-slate-200/70">
                <span className="text-[11px] text-slate-400 block">Mạng EVM (Chain ID)</span>
                <span className="font-semibold text-slate-800">{wallet.networkName}</span>
              </div>
              <div className="bg-white/80 px-3 py-2 rounded-lg border border-slate-200/70">
                <span className="text-[11px] text-slate-400 block">Trạng thái Smart Contract</span>
                <span className={`font-semibold ${wallet.contractDeployed ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {wallet.contractDeployed === null
                    ? 'Chưa kiểm tra'
                    : wallet.contractDeployed
                    ? 'Đã deploy on-chain'
                    : 'Chưa deploy trên mạng này'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Smart Contract Address Configuration & Inspection */}
        <form onSubmit={handleSaveContractAddress} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-semibold">Địa chỉ Smart Contract đã deploy</span>
            <button
              type="button"
              onClick={copyContractAddr}
              className="text-sky-600 hover:text-sky-700 flex items-center gap-1 font-medium"
            >
              {copiedContract ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedContract ? 'Đã chép' : 'Sao chép'}
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={contractInput}
              onChange={(e) => setContractInput(e.target.value)}
              placeholder="0x..."
              className="flex-1 font-mono font-medium text-slate-800 bg-white px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={contractInput.trim() === contractAddress}
              className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold rounded-lg transition-colors"
            >
              Lưu địa chỉ
            </button>
            <button
              type="button"
              onClick={handleVerifyContract}
              disabled={isCheckingContract}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold rounded-lg transition-colors"
            >
              {isCheckingContract ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
              <span>Kiểm tra kết nối</span>
            </button>
          </div>
          {contractCheckMessage && (
            <p className="text-[11px] text-slate-600 bg-white px-3 py-2 rounded-lg border border-slate-200/80">
              {contractCheckMessage}
            </p>
          )}
        </form>

        {onOpenContract && (
          <div className="pt-2">
            <button
              onClick={onOpenContract}
              className="flex items-center gap-2 px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-xl text-xs font-semibold transition-colors"
            >
              <FileCode className="w-4 h-4" />
              <span>Xem toàn bộ mã hợp đồng thông minh LabAssetManager.sol</span>
            </button>
          </div>
        )}
      </div>

      {/* Demo Workflow & Instructions */}
      <div className="p-6 bg-white/95 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
          <HelpCircle className="w-4 h-4 text-sky-600" />
          <span>Trình tự kịch bản Demo hoàn chỉnh cho giảng viên / hội đồng</span>
        </div>

        <ol className="list-decimal list-inside space-y-2 text-slate-600 leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-200/60">
          <li><strong>Tạo asset mới:</strong> Nhập mã tài sản mới (TS009), chọn người quản lý, ký giao dịch Smart Contract.</li>
          <li><strong>Xem trong Danh sách thiết bị:</strong> Kiểm tra trạng thái "Sẵn sàng" và các bộ lọc tìm kiếm.</li>
          <li><strong>Bàn giao thiết bị:</strong> Chuyển quyền quản lý sang cán bộ khác và kiểm tra TxHash phát sinh.</li>
          <li><strong>Mượn thiết bị:</strong> Chuyển trạng thái sang "Đang được mượn", ghi nhận người mượn và mục đích.</li>
          <li><strong>Trả thiết bị:</strong> Xác nhận nghiệm thu và trả thiết bị về trạng thái "Sẵn sàng".</li>
          <li><strong>Gửi bảo trì & Hoàn tất:</strong> Tạo phiếu bảo dưỡng kỹ thuật và nghiệm thu hoàn thành.</li>
          <li><strong>Tem mã QR:</strong> Xem mã QR riêng cho từng thiết bị, tải ảnh hoặc in tem dán.</li>
          <li><strong>Quét QR:</strong> Mô phỏng camera scanner để tìm nhanh chi tiết thiết bị.</li>
          <li><strong>Lịch sử sử dụng & Giao dịch:</strong> Xem timeline dọc và tra cứu Transaction Hash, Block Number.</li>
        </ol>
      </div>

      {/* Reset Data card */}
      <div className="p-6 bg-white/95 rounded-2xl border border-rose-200/80 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
          <Database className="w-4 h-4" />
          <span>Đặt lại dữ liệu Demo ban đầu</span>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Xóa các tài sản và giao dịch đã tạo mới trong phiên làm việc, khôi phục lại 8 thiết bị mẫu ban đầu (TS001 - TS008) theo đúng kịch bản đề tài.
        </p>
        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục dữ liệu mẫu ban đầu</span>
          </button>
        ) : (
          <div className="p-3.5 bg-rose-50/90 border border-rose-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-rose-800 font-medium">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Bạn có chắc chắn muốn đặt lại toàn bộ dữ liệu mẫu ban đầu cho đồ án Blockchain?</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg font-medium"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold"
              >
                Xác nhận đặt lại
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

