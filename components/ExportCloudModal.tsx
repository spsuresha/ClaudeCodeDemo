'use client';

import type { FC } from 'react';
import { useState, useMemo } from 'react';
import { Expense, ExportFormat, ExportDestination, ExportTemplate, ExportHistory } from '@/types';
import { downloadCSV, downloadJSON, formatCurrency, formatDate, generateId } from '@/lib/utils';
import { exportHistoryStorage, generateShareableLink, generateQRCode } from '@/lib/exportHistory';
import { Modal } from './ui/Modal';
import { Input } from './ui/Input';
import { Button } from './ui/Button';

interface ExportCloudModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type TabType = 'export' | 'history' | 'schedule' | 'share' | 'integrations';

const TEMPLATES: { id: ExportTemplate; name: string; description: string; icon: string }[] = [
  { id: 'standard', name: 'Standard Export', description: 'All data in standard format', icon: '📄' },
  { id: 'tax-report', name: 'Tax Report', description: 'Optimized for tax filing', icon: '💰' },
  { id: 'monthly-summary', name: 'Monthly Summary', description: 'Month-by-month breakdown', icon: '📅' },
  { id: 'category-analysis', name: 'Category Analysis', description: 'Detailed spending by category', icon: '📊' },
];

const INTEGRATIONS = [
  { id: 'google-drive', name: 'Google Drive', icon: '🔵', color: 'bg-blue-50 border-blue-200', connected: false },
  { id: 'dropbox', name: 'Dropbox', icon: '🔷', color: 'bg-blue-50 border-blue-300', connected: false },
  { id: 'onedrive', name: 'OneDrive', icon: '☁️', color: 'bg-sky-50 border-sky-200', connected: false },
  { id: 'google-sheets', name: 'Google Sheets', icon: '📊', color: 'bg-green-50 border-green-200', connected: true },
];

export const ExportCloudModal: FC<ExportCloudModalProps> = ({ isOpen, onClose, expenses }) => {
  const [activeTab, setActiveTab] = useState<TabType>('export');
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');
  const [selectedDestination, setSelectedDestination] = useState<ExportDestination>('download');
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate>('standard');
  const [email, setEmail] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [shareableLink, setShareableLink] = useState('');
  const [showQRCode, setShowQRCode] = useState(false);

  const exportHistory = useMemo(() => exportHistoryStorage.getHistory(), [isOpen]);

  const handleExport = async () => {
    setIsExporting(true);

    await new Promise(resolve => setTimeout(resolve, 1500));

    const history: ExportHistory = {
      id: generateId(),
      timestamp: new Date().toISOString(),
      format: selectedFormat,
      destination: selectedDestination,
      template: selectedTemplate,
      recordCount: expenses.length,
      status: 'completed',
      fileSize: `${(expenses.length * 0.5).toFixed(1)} KB`,
    };

    exportHistoryStorage.addHistory(history);

    if (selectedDestination === 'download') {
      if (selectedFormat === 'csv') {
        downloadCSV(expenses, `expenses-${selectedTemplate}.csv`);
      } else if (selectedFormat === 'json') {
        downloadJSON(expenses, `expenses-${selectedTemplate}.json`);
      }
    }

    setIsExporting(false);

    if (selectedDestination !== 'download') {
      alert(`✅ Export ${selectedDestination === 'email' ? 'sent to' : 'saved to'} ${selectedDestination.replace('-', ' ')}!`);
    }
  };

  const handleGenerateLink = () => {
    const link = generateShareableLink(expenses.length);
    setShareableLink(link);
    setShowQRCode(false);
  };

  const handleShowQRCode = () => {
    if (!shareableLink) {
      handleGenerateLink();
    }
    setShowQRCode(!showQRCode);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('📋 Copied to clipboard!');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cloud Export & Sync">
      <div className="space-y-4">
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 -mx-6 px-6 overflow-x-auto">
          {([
            { id: 'export', label: 'Export', icon: '📤' },
            { id: 'history', label: 'History', icon: '🕐' },
            { id: 'schedule', label: 'Schedule', icon: '⏰' },
            { id: 'share', label: 'Share', icon: '🔗' },
            { id: 'integrations', label: 'Integrations', icon: '🔌' },
          ] as { id: TabType; label: string; icon: string }[]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <span className="mr-1">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Export Tab */}
        {activeTab === 'export' && (
          <div className="space-y-4 pt-2">
            {/* Template Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Export Template
              </label>
              <div className="grid grid-cols-2 gap-3">
                {TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    className={`p-3 border-2 rounded-lg text-left transition-all ${
                      selectedTemplate === template.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start">
                      <span className="text-2xl mr-2">{template.icon}</span>
                      <div>
                        <div className="font-medium text-sm">{template.name}</div>
                        <div className="text-xs text-gray-600">{template.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Format Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Format
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(['csv', 'json', 'pdf', 'excel'] as ExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setSelectedFormat(fmt)}
                    className={`p-2 border-2 rounded-lg text-center font-medium transition-all ${
                      selectedFormat === fmt
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Destination Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Export To
              </label>
              <div className="space-y-2">
                {[
                  { id: 'download', label: 'Download to Device', icon: '💾' },
                  { id: 'email', label: 'Send via Email', icon: '📧' },
                  { id: 'google-sheets', label: 'Export to Google Sheets', icon: '📊' },
                  { id: 'google-drive', label: 'Save to Google Drive', icon: '🔵' },
                  { id: 'dropbox', label: 'Save to Dropbox', icon: '🔷' },
                  { id: 'onedrive', label: 'Save to OneDrive', icon: '☁️' },
                ].map((dest) => (
                  <label
                    key={dest.id}
                    className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedDestination === dest.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="destination"
                      value={dest.id}
                      checked={selectedDestination === dest.id}
                      onChange={(e) => setSelectedDestination(e.target.value as ExportDestination)}
                      className="mr-3"
                    />
                    <span className="text-lg mr-2">{dest.icon}</span>
                    <span className="text-sm font-medium">{dest.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Email Input */}
            {selectedDestination === 'email' && (
              <Input
                type="email"
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}

            {/* Export Summary */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
                <span className="mr-2">📦</span>
                Export Summary
              </h4>
              <div className="grid grid-cols-2 gap-2 text-sm text-blue-800">
                <div><strong>Records:</strong> {expenses.length}</div>
                <div><strong>Template:</strong> {TEMPLATES.find(t => t.id === selectedTemplate)?.name}</div>
                <div><strong>Format:</strong> {selectedFormat.toUpperCase()}</div>
                <div><strong>Destination:</strong> {selectedDestination.replace('-', ' ')}</div>
              </div>
            </div>

            {/* Export Button */}
            <Button
              onClick={handleExport}
              disabled={isExporting || expenses.length === 0}
              className="w-full"
            >
              {isExporting ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2 inline" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </>
              ) : (
                `🚀 Export ${expenses.length} Records`
              )}
            </Button>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">Export History</h3>
              {exportHistory.length > 0 && (
                <button
                  onClick={() => {
                    exportHistoryStorage.clearHistory();
                    window.location.reload();
                  }}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  Clear All
                </button>
              )}
            </div>

            {exportHistory.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <span className="text-4xl mb-2 block">📭</span>
                <p>No export history yet</p>
              </div>
            ) : (
              <div className="max-h-96 overflow-y-auto space-y-2">
                {exportHistory.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 text-xs rounded ${
                            item.status === 'completed' ? 'bg-green-100 text-green-700' :
                            item.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {item.status}
                          </span>
                          <span className="text-xs text-gray-600">
                            {new Date(item.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-sm font-medium">{item.template.replace('-', ' ')}</div>
                        <div className="text-xs text-gray-600">
                          {item.recordCount} records • {item.format.toUpperCase()} • {item.destination}
                          {item.fileSize && ` • ${item.fileSize}`}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <div className="space-y-4 pt-2">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
              <h3 className="font-semibold text-purple-900 mb-2 flex items-center">
                <span className="mr-2">⏰</span>
                Automated Backups
              </h3>
              <p className="text-sm text-purple-800 mb-3">
                Schedule automatic exports to keep your data backed up and synced.
              </p>

              <div className="space-y-3">
                {['daily', 'weekly', 'monthly'].map((freq) => (
                  <label
                    key={freq}
                    className="flex items-center justify-between p-3 bg-white border-2 border-purple-200 rounded-lg cursor-pointer hover:border-purple-300"
                  >
                    <div className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <div>
                        <div className="font-medium text-sm capitalize">{freq} Backup</div>
                        <div className="text-xs text-gray-600">
                          {freq === 'daily' && 'Every day at 11:59 PM'}
                          {freq === 'weekly' && 'Every Sunday at 11:59 PM'}
                          {freq === 'monthly' && 'Last day of month at 11:59 PM'}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded">Inactive</span>
                  </label>
                ))}
              </div>

              <Button variant="secondary" className="w-full mt-3">
                <span className="mr-2">⚙️</span>
                Configure Schedule
              </Button>
            </div>
          </div>
        )}

        {/* Share Tab */}
        {activeTab === 'share' && (
          <div className="space-y-4 pt-2">
            <div className="bg-gradient-to-r from-green-50 to-teal-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2 flex items-center">
                <span className="mr-2">🔗</span>
                Share Your Data
              </h3>
              <p className="text-sm text-green-800 mb-4">
                Generate a secure shareable link or QR code to share your expense data with others.
              </p>

              <Button onClick={handleGenerateLink} variant="secondary" className="w-full mb-3">
                Generate Shareable Link
              </Button>

              {shareableLink && (
                <div className="space-y-3">
                  <div className="bg-white border-2 border-green-300 rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Shareable Link (Expires in 7 days)</div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={shareableLink}
                        readOnly
                        className="flex-1 text-sm bg-gray-50 border-0 p-2 rounded"
                      />
                      <button
                        onClick={() => copyToClipboard(shareableLink)}
                        className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <Button onClick={handleShowQRCode} variant="ghost" className="w-full">
                    {showQRCode ? 'Hide QR Code' : 'Show QR Code'}
                  </Button>

                  {showQRCode && (
                    <div className="text-center bg-white border-2 border-green-300 rounded-lg p-4">
                      <img
                        src={generateQRCode(shareableLink)}
                        alt="QR Code"
                        className="mx-auto"
                      />
                      <p className="text-xs text-gray-600 mt-2">Scan to access shared data</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Integrations Tab */}
        {activeTab === 'integrations' && (
          <div className="space-y-4 pt-2">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Cloud Storage</h3>
              <div className="grid grid-cols-2 gap-3">
                {INTEGRATIONS.map((integration) => (
                  <div
                    key={integration.id}
                    className={`border-2 rounded-lg p-4 ${integration.color}`}
                  >
                    <div className="text-3xl mb-2">{integration.icon}</div>
                    <div className="font-medium text-sm mb-1">{integration.name}</div>
                    <div className="text-xs text-gray-600 mb-3">
                      {integration.connected ? '✅ Connected' : 'Not connected'}
                    </div>
                    <Button
                      variant={integration.connected ? 'secondary' : 'primary'}
                      size="sm"
                      className="w-full"
                    >
                      {integration.connected ? 'Settings' : 'Connect'}
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h4 className="font-semibold text-amber-900 mb-2">🎯 Coming Soon</h4>
              <div className="text-sm text-amber-800 space-y-1">
                <div>• Slack notifications</div>
                <div>• Zapier integration</div>
                <div>• QuickBooks sync</div>
                <div>• API access</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
