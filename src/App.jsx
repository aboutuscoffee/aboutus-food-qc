import { useCallback, useEffect, useState } from 'react';
import {
  fetchAll,
  saveEntry,
  deleteEntry,
  uploadEntryMedia,
  savePoint,
  deletePoint,
  addPointMedia,
  deletePointMedia,
  addPointLink,
  updateCheckerComment,
  addDishPhoto,
  deleteDishPhoto,
} from './lib/db';
import NewEntryForm from './components/qc/NewEntryForm';
import HistoryTab from './components/qc/HistoryTab';
import ReferenceTab from './components/qc/ReferenceTab';

export default function App() {
  useEffect(() => {
    if ('caches' in window) {
      caches.keys().then(names => Promise.all(names.map(n => caches.delete(n))));
    }
  }, []);

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('new');
  const [toast, setToast] = useState(null); // { text, isError }

  useEffect(() => {
    fetchAll()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  const showToast = useCallback((text, isError = false) => {
    setToast({ text, isError });
  }, []);

  const onSaveEntry = useCallback(async (entryFields) => {
    const saved = await saveEntry(entryFields);
    setData((d) => ({ ...d, entries: [saved, ...d.entries] }));
    return saved;
  }, []);

  const onDeleteEntry = useCallback(async (id) => {
    await deleteEntry(id);
    setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }));
  }, []);

  const onUpdateCheckerComment = useCallback(async (id, text) => {
    const saved = await updateCheckerComment(id, text);
    setData((d) => ({ ...d, entries: d.entries.map((e) => (e.id === saved.id ? saved : e)) }));
    return saved;
  }, []);

  const onAddPoint = useCallback(async (fields) => {
    const saved = await savePoint(fields);
    setData((d) => ({ ...d, referencePoints: [...d.referencePoints, saved] }));
    return saved;
  }, []);

  const onUpdatePointText = useCallback(async (id, text) => {
    const saved = await savePoint({ id, point_text: text });
    setData((d) => ({ ...d, referencePoints: d.referencePoints.map((p) => (p.id === saved.id ? saved : p)) }));
    return saved;
  }, []);

  const onDeletePoint = useCallback(async (id) => {
    await deletePoint(id);
    setData((d) => ({
      ...d,
      referencePoints: d.referencePoints.filter((p) => p.id !== id),
      referencePointMedia: d.referencePointMedia.filter((m) => m.point_id !== id),
    }));
  }, []);

  const onAddMedia = useCallback(async (pointId, file) => {
    const saved = await addPointMedia(pointId, file);
    setData((d) => ({ ...d, referencePointMedia: [...d.referencePointMedia, saved] }));
    return saved;
  }, []);

  const onDeleteMedia = useCallback(async (id) => {
    await deletePointMedia(id);
    setData((d) => ({ ...d, referencePointMedia: d.referencePointMedia.filter((m) => m.id !== id) }));
  }, []);

  const onAddLink = useCallback(async (pointId, url) => {
    const saved = await addPointLink(pointId, url);
    setData((d) => ({ ...d, referencePointMedia: [...d.referencePointMedia, saved] }));
    return saved;
  }, []);

  const onAddDishPhoto = useCallback(async (dishName, purpose, file) => {
    const saved = await addDishPhoto(dishName, purpose, file);
    setData((d) => ({ ...d, dishPhotos: [...d.dishPhotos, saved] }));
    return saved;
  }, []);

  const onDeleteDishPhoto = useCallback(async (id) => {
    await deleteDishPhoto(id);
    setData((d) => ({ ...d, dishPhotos: d.dishPhotos.filter((p) => p.id !== id) }));
  }, []);

  const changeTab = (tab) => {
    setActiveTab(tab);
    setToast(null);
  };

  if (error) {
    return <div id="qcf-app"><div className="qcf-body"><div className="qcf-toast-err">読み込みエラー：{error}</div></div></div>;
  }
  if (!data) {
    return <div id="qcf-app"><div className="qcf-loading">読み込み中…</div></div>;
  }

  return (
    <div id="qcf-app">
      <div className="qcf-header">
        <p className="qcf-brand">ABOUT US COFFEE</p>
        <h1>フードメニュー QCログ</h1>
      </div>
      <div className="qcf-tabs">
        <button className={'qcf-tab' + (activeTab === 'new' ? ' active' : '')} onClick={() => changeTab('new')}>
          新規記録
        </button>
        <button className={'qcf-tab' + (activeTab === 'history' ? ' active' : '')} onClick={() => changeTab('history')}>
          履歴（{data.entries.length}）
        </button>
        <button className={'qcf-tab' + (activeTab === 'reference' ? ' active' : '')} onClick={() => changeTab('reference')}>
          お手本
        </button>
      </div>
      <div className="qcf-body">
        {toast && <div className={toast.isError ? 'qcf-toast-err' : 'qcf-toast'}>{toast.text}</div>}
        {activeTab === 'new' && (
          <NewEntryForm
            referencePoints={data.referencePoints}
            referencePointMedia={data.referencePointMedia}
            onUploadMedia={uploadEntryMedia}
            onSave={onSaveEntry}
            showToast={showToast}
          />
        )}
        {activeTab === 'history' && (
          <HistoryTab
            entries={data.entries}
            referencePoints={data.referencePoints}
            referencePointMedia={data.referencePointMedia}
            onDelete={onDeleteEntry}
            onUpdateCheckerComment={onUpdateCheckerComment}
            showToast={showToast}
          />
        )}
        {activeTab === 'reference' && (
          <ReferenceTab
            referencePoints={data.referencePoints}
            referencePointMedia={data.referencePointMedia}
            onAddPoint={onAddPoint}
            onUpdatePointText={onUpdatePointText}
            onDeletePoint={onDeletePoint}
            onAddMedia={onAddMedia}
            onDeleteMedia={onDeleteMedia}
            onAddLink={onAddLink}
            dishPhotos={data.dishPhotos}
            onAddDishPhoto={onAddDishPhoto}
            onDeleteDishPhoto={onDeleteDishPhoto}
            showToast={showToast}
          />
        )}
      </div>
    </div>
  );
}
