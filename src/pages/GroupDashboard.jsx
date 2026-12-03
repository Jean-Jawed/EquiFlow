import { useState, useEffect, useRef, useLayoutEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../firebase';
import { doc, collection, onSnapshot, updateDoc } from 'firebase/firestore';
import ExpenseList from '../components/expenses/ExpenseList';
import BalanceView from '../components/balances/BalanceView';
import ParticipantList from '../components/participants/ParticipantList';
import ShareGroupModal from '../components/groups/ShareGroupModal';
import EditGroupModal from '../components/groups/EditGroupModal';
import GroupSummary from '../components/groups/GroupSummary';
import InstallButton from '../components/pwa/InstallButton';
import AddExpenseModal from '../components/expenses/AddExpenseModal';
import Footer from '../components/layout/Footer';
import { LogoMark } from '../components/ui/Logo';
import Icon from '../components/ui/Icon';
import { showToast } from '../utils/toast';
import { addOrUpdate, remove as removeRecentGroup } from '../utils/recentGroups';
import { useAuth } from '../components/auth/AuthProvider';
import { createGroupUrl, isBannerDismissed, dismissBanner, isGroupCreatedHere } from '../utils/growth';
import { useMe, isSettlement } from '../utils/me';
import { calculateSettlements } from '../utils/calculations';
import { withViewTransition } from '../utils/motion';

const TABS = [
  { id: 'expenses', label: 'Dépenses' },
  { id: 'balances', label: 'Équilibres' },
  { id: 'participants', label: 'Participants' },
];

const GroupDashboard = () => {
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [activeTab, setActiveTab] = useState('expenses');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const menuRef = useRef(null);
  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const { user } = useAuth();
  const [bannerDismissed, setBannerDismissed] = useState(() => isBannerDismissed(groupId));
  const [me, setMe] = useMe(groupId);

  useEffect(() => {
    let recorded = false;

    const unsubGroup = onSnapshot(doc(db, 'groups', groupId), (groupDoc) => {
      if (!groupDoc.exists() || groupDoc.data().deleted === true) {
        setGroup(null);
      } else {
        const data = groupDoc.data();
        setGroup({ id: groupDoc.id, ...data });
        if (!recorded) {
          addOrUpdate(groupDoc.id, data.name);
          recorded = true;
        }
      }
    }, (error) => {
      console.error('Error loading group:', error);
    });

    return () => unsubGroup();
  }, [groupId]);

  useEffect(() => {
    const unsubParticipants = onSnapshot(
      collection(db, `groups/${groupId}/participants`),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setParticipants(data);
        setLoading(false);
      }
    );

    const unsubExpenses = onSnapshot(
      collection(db, `groups/${groupId}/expenses`),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        data.sort((a, b) => {
          const dateA = a.date?.toDate?.() || new Date(a.date);
          const dateB = b.date?.toDate?.() || new Date(b.date);
          return dateB - dateA;
        });
        setExpenses(data);
      }
    );

    return () => {
      unsubParticipants();
      unsubExpenses();
    };
  }, [groupId]);

  useEffect(() => {
    if (!showMenu) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  // Soulignement glissant sous l'onglet actif
  useLayoutEffect(() => {
    const el = tabRefs.current[activeTab];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeTab, loading, group]);

  const counts = useMemo(() => ({
    expenses: expenses.filter((e) => !isSettlement(e)).length,
    balances: calculateSettlements(participants, expenses).length,
    participants: participants.length,
  }), [expenses, participants]);

  const changeTab = (tab) => {
    if (tab === activeTab) return;
    withViewTransition(() => setActiveTab(tab));
  };

  const handleDeleteGroup = async () => {
    setDeleting(true);
    try {
      await updateDoc(doc(db, 'groups', groupId), { deleted: true });
      removeRecentGroup(groupId);
      window.location.assign('/');
    } catch (error) {
      console.error('Error deleting group:', error);
      showToast('Erreur lors de la suppression', 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" role="status" aria-label="Chargement"></div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <img src="/illustrations/fils-dettes-800.webp" alt="" className="w-64 mb-8 mix-blend-multiply" />
        <h1 className="font-display text-3xl font-bold">Groupe introuvable</h1>
        <p className="text-ink-soft mt-2 max-w-sm">Le lien est peut-être incomplet, ou le groupe a été supprimé.</p>
        <a href="/" className="btn-primary mt-6">Retour à l'accueil</a>
      </div>
    );
  }

  const isCreator = isGroupCreatedHere(groupId) || (!!user?.uid && group.createdBy === user.uid);
  const showBanner = !bannerDismissed && !isCreator;

  return (
    <div className="min-h-screen flex flex-col">
      {/* En-tête */}
      <header className="bg-paper/95 backdrop-blur-md sticky top-0 z-30 border-b border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 pt-4 pb-3">
            <div className="flex items-center gap-3 min-w-0">
              <a href="/" title="Accueil EquiFlow" className="flex-shrink-0 transition-transform duration-300 ease-spring hover:-rotate-6">
                <LogoMark className="w-9 h-9" />
              </a>
              <div className="min-w-0">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-ink truncate leading-tight">{group.name}</h1>
                {group.description && (
                  <p className="text-sm text-ink-soft truncate">{group.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => setShowShareModal(true)}
                className="btn-primary !py-2.5 !px-4 text-sm"
              >
                <Icon name="share" className="w-[18px] h-[18px]" />
                <span className="hidden sm:inline">Inviter</span>
              </button>
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setShowMenu(prev => !prev)}
                  className="btn-icon"
                  aria-label="Plus d'options"
                  aria-expanded={showMenu}
                >
                  <Icon name="more" />
                </button>
                {showMenu && (
                  <div className="menu" role="menu">
                    <button
                      onClick={() => { setShowEditModal(true); setShowMenu(false); }}
                      className="menu-item"
                    >
                      <Icon name="edit" className="w-[18px] h-[18px]" />
                      Modifier le groupe
                    </button>
                    <InstallButton onDone={() => setShowMenu(false)} />
                    <hr className="dash my-1 mx-2" />
                    <button
                      onClick={() => { setShowDeleteConfirm(true); setShowMenu(false); }}
                      className="menu-item is-danger"
                    >
                      <Icon name="trash" className="w-[18px] h-[18px]" />
                      Supprimer le groupe
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Onglets */}
          <nav className="relative flex gap-6 -mb-px overflow-x-auto no-scrollbar" role="tablist">
            {TABS.map(tab => (
              <button
                key={tab.id}
                ref={(el) => { tabRefs.current[tab.id] = el; }}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => changeTab(tab.id)}
                className={`relative py-3 font-medium text-[0.95rem] whitespace-nowrap transition-colors ${
                  activeTab === tab.id ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab.label}
                {counts[tab.id] > 0 && (
                  <span className={`ml-1.5 num text-xs px-1.5 py-0.5 rounded-full transition-colors ${
                    activeTab === tab.id ? 'bg-marker text-ink' : 'bg-paper-deep text-ink-soft'
                  }`}>
                    {counts[tab.id]}
                  </span>
                )}
              </button>
            ))}
            <span
              className="absolute bottom-0 h-[3px] rounded-full bg-ink transition-all duration-500 ease-out"
              style={{ left: indicator.left, width: indicator.width }}
              aria-hidden="true"
            />
          </nav>
        </div>
      </header>

      {/* Bandeau d'acquisition : visible par les invités, pas par le créateur */}
      {showBanner && (
        <div className="bg-marker-soft border-b border-[#efdc9a]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-3 text-sm">
            <p className="flex-1 text-ink">
              Organisé avec <strong>EquiFlow</strong> : gratuit, sans inscription, sans limite.{' '}
              <a
                href={createGroupUrl('group_banner')}
                className="font-semibold underline underline-offset-2 decoration-2 hover:decoration-ink whitespace-nowrap"
              >
                Créer mon propre groupe →
              </a>
            </p>
            <button
              onClick={() => { dismissBanner(groupId); setBannerDismissed(true); }}
              className="btn-icon !w-8 !h-8"
              aria-label="Masquer ce message"
              title="Masquer"
            >
              <Icon name="close" className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Contenu */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28">
        <GroupSummary
          participants={participants}
          expenses={expenses}
          currency={group.currency}
          me={me}
          onChooseMe={setMe}
        />

        <div className="bg-paper" style={{ viewTransitionName: 'tab-panel' }}>
          {activeTab === 'expenses' && (
            <ExpenseList
              expenses={expenses}
              participants={participants}
              currency={group.currency}
              groupId={groupId}
              onAdd={() => setShowAddExpense(true)}
              onAddParticipants={() => changeTab('participants')}
            />
          )}
          {activeTab === 'balances' && (
            <BalanceView
              participants={participants}
              expenses={expenses}
              currency={group.currency}
              groupName={group.name}
              groupId={groupId}
              me={me}
            />
          )}
          {activeTab === 'participants' && (
            <ParticipantList
              participants={participants}
              groupId={groupId}
              expenses={expenses}
              currency={group.currency}
              me={me}
              onChooseMe={setMe}
            />
          )}
        </div>
      </main>

      <Footer compact />

      {/* Bouton d'ajout */}
      {activeTab === 'expenses' && participants.length > 0 && (
        <button
          onClick={() => setShowAddExpense(true)}
          className="fab"
        >
          <Icon name="plus" strokeWidth={2.25} />
          Dépense
        </button>
      )}

      {/* Modales */}
      {showShareModal && (
        <ShareGroupModal
          onClose={() => setShowShareModal(false)}
          shareLink={group.shareLink || `${window.location.origin}/group/${groupId}`}
          groupName={group.name}
        />
      )}

      {showAddExpense && (
        <AddExpenseModal
          onClose={() => setShowAddExpense(false)}
          groupId={groupId}
          participants={participants}
          currency={group.currency}
          me={me}
        />
      )}

      {showEditModal && (
        <EditGroupModal
          onClose={() => setShowEditModal(false)}
          group={group}
        />
      )}

      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => !deleting && setShowDeleteConfirm(false)}>
          <div className="modal-content !max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 sm:p-7">
              <h2 className="font-display text-2xl font-bold text-ink mb-2">Supprimer le groupe ?</h2>
              <p className="text-ink-soft text-sm mb-6">
                Cette action est irréversible. Le groupe et toutes ses données ne seront plus accessibles.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className="btn-secondary flex-1"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteGroup}
                  disabled={deleting}
                  className="btn-danger flex-1"
                >
                  {deleting ? 'Suppression…' : 'Supprimer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupDashboard;
