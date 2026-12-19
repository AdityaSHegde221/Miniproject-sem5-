import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import { ClipboardCheck, CheckCircle2, AlertCircle, X, ShieldAlert } from 'lucide-react';

// The three quantity boxes in the GRN form
const QTY_FIELDS = [
  { key: 'received', label: 'Received (Good)', color: 'emerald' },
  { key: 'damaged', label: 'Damaged Items', color: 'rose' },
  { key: 'missing', label: 'Missing / Short', color: 'amber' }
];

const INPUT_STYLES = {
  emerald: 'bg-emerald-50/50 border-emerald-200 text-emerald-800',
  rose: 'bg-rose-50/50 border-rose-200 text-rose-800',
  amber: 'bg-amber-50/50 border-amber-200 text-amber-800'
};

const LABEL_STYLES = { emerald: 'text-emerald-700', rose: 'text-rose-700', amber: 'text-amber-700' };

export const IncomingOrders = () => {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // order open in the modal
  const [qty, setQty] = useState({ received: 0, damaged: 0, missing: 0 });
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const autoOpened = useRef(false);

  const openModal = (order) => {
    setSelected(order);
    setQty({ received: order.quantity, damaged: 0, missing: 0 });
    setRemarks('');
    setFeedback(null);
  };

  const closeModal = () => {
    setSelected(null);
    setFeedback(null);
  };

  const fetchOrders = async () => {
    try {
      const res = await api.get('/warehouse/incoming-orders');
      const list = res.data.incomingOrders || [];
      setOrders(list);

      // If the page was opened with ?poId=..., open that order once
      const poId = searchParams.get('poId');
      if (poId && !autoOpened.current) {
        autoOpened.current = true;
        const order = list.find((o) => String(o.id) === poId);
        if (order) openModal(order);
      }
    } catch (err) {
      console.error('Failed to load incoming orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const received = Number(qty.received);
    const damaged = Number(qty.damaged);
    const missing = Number(qty.missing);
    const total = received + damaged + missing;

    if ([received, damaged, missing].some((n) => !Number.isInteger(n) || n < 0)) {
      return setFeedback({ type: 'error', message: 'Quantities must be whole numbers and cannot be negative.' });
    }
    if (total > Number(selected.quantity)) {
      return setFeedback({ type: 'error', message: `Total (${total}) cannot be more than the ordered quantity (${selected.quantity}).` });
    }

    setSubmitting(true);
    try {
      const res = await api.post('/warehouse/receipts', {
        poId: selected.id,
        receivedQuantity: received,
        damagedQuantity: damaged,
        missingQuantity: missing,
        remarks
      });
      const grn = res.data.goodsReceipt;
      setSelected(null);
      setFeedback({
        type: 'success',
        message: `Goods Receipt Note ${grn.grn_number} created successfully! Status: ${grn.status}. Finance and Shopkeeper have been notified for 3-way reconciliation.`
      });
      fetchOrders();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to record goods receipt.' });
    } finally {
      setSubmitting(false);
    }
  };

  const hasDiscrepancy =
    selected && (Number(qty.damaged) > 0 || Number(qty.missing) > 0 || Number(qty.received) !== Number(selected.quantity));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Incoming Deliveries & Goods Receipt</h1>
        <p className="text-xs text-slate-500">Inspect physical shipments, record accurate quantities, and issue official GRNs</p>
      </div>

      {/* Page message (only when the modal is closed) */}
      {feedback && !selected && (
        <div
          className={`p-4 rounded-2xl border text-xs font-medium flex items-center justify-between ${
            feedback.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="font-bold underline ml-4">Dismiss</button>
        </div>
      )}

      {/* Orders table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-400 text-xs">Loading dock schedule...</div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs font-medium">No shipments awaiting goods receipt.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">PO Number</th>
                  <th className="px-6 py-4">Vendor / Supplier</th>
                  <th className="px-6 py-4">Product Details</th>
                  <th className="px-6 py-4">Ordered Quantity</th>
                  <th className="px-6 py-4">Order Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Physical Inspection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {orders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4 font-mono font-bold text-navy-900">{po.po_number}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">
                      {po.vendor_name}
                      <span className="text-[11px] text-slate-400 block font-normal">{po.vendor_company}</span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {po.product_name}
                      <span className="text-[11px] text-slate-400 block font-normal">{po.product_category}</span>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-navy-900 text-sm">{po.quantity} {po.product_unit}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(po.order_date).toLocaleDateString()}</td>
                    <td className="px-6 py-4"><Badge status={po.status} /></td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => openModal(po)}
                        className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl transition shadow-sm inline-flex items-center space-x-1.5"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Log GRN</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* GRN modal */}
      {selected && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="max-w-lg w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Goods Receipt Note</span>
                <h3 className="text-lg font-bold text-slate-900">Physical Delivery Inspection</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">PO: {selected.po_number}</p>
              </div>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs mb-4">
              <p><strong>Supplier:</strong> {selected.vendor_name}</p>
              <p className="mt-0.5"><strong>Product:</strong> {selected.product_name}</p>
              <p className="mt-0.5">
                <strong>Contracted PO Quantity:</strong>{' '}
                <span className="font-bold text-navy-900">{selected.quantity} {selected.product_unit || 'units'}</span>
              </p>
            </div>

            {/* Error shown inside the modal */}
            {feedback?.type === 'error' && (
              <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{feedback.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                {QTY_FIELDS.map((f) => (
                  <div key={f.key}>
                    <label htmlFor={`grn-${f.key}`} className={`block font-semibold uppercase tracking-wider mb-1 ${LABEL_STYLES[f.color]}`}>
                      {f.label}
                    </label>
                    <input
                      id={`grn-${f.key}`}
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={qty[f.key]}
                      onChange={(e) => setQty({ ...qty, [f.key]: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-xl font-bold text-sm focus:outline-none ${INPUT_STYLES[f.color]}`}
                    />
                  </div>
                ))}
              </div>

              {hasDiscrepancy && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-start space-x-2">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Discrepancy Detected:</strong> GRN will be flagged as Discrepancy. Finance 3-way reconciliation will detect this and automatically block full payment until resolved.
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="grn-remarks" className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Inspection Remarks / Bay Notes
                </label>
                <textarea
                  id="grn-remarks"
                  rows="3"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Inspected at Dock 3. Outer carton intact, serial numbers checked."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 resize-none font-medium"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
                <button type="button" onClick={closeModal} className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 font-bold rounded-xl text-slate-950 transition shadow flex items-center space-x-1.5 disabled:opacity-60"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>{submitting ? 'Generating GRN...' : 'Commit Goods Receipt (GRN)'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncomingOrders;
