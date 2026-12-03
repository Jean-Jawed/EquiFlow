import { useState, useEffect, useRef, useLayoutEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../../firebase';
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
import { LogoMark } from '../../components/ui/Logo';
import Icon from '../../components/ui/Icon';
import { showToast } from '../../utils/toast';
import { addOrUpdate, remove as removeRecentGroup } from '../../utils/recentGroups';
import { useAuth } from '../../components/auth/AuthProvider';
import { createGroupUrlEn, isBannerDismissed, dismissBanner, isGroupCreatedHere } from '../../utils/growth';
import { useMe, isSettlement } from '../../utils/me';
import { calculateSettlements } from '../../utils/calculations';
import { withViewTransition } from '../../utils/motion';

const TABS = [
  { id: 'expenses', label: 'Expenses' },
  { id: 'balances', label: 'Balances' },
  { id: 'participants', label: 'People' },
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

  // Sliding underline under the active tab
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
      window.location.assign('/en/');
    } catch (error) {
      console.error('Error deleting group:', error);
      showToast('Could not delete the group', 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" role="status" aria-label="Loading"></div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <img src="/illustrations/fils-dettes-800.webp" alt="" className="w-64 mb-8 mix-blend-multiply" />
        <h1 className="font-display text-3xl font-bold">Group not found</h1>
        <p className="text-ink-soft mt-2 max-w-sm">The link may be incomplete, or the group was deleted.</p>
        <a href="/en/" className="btn-primary mt-6">Back to home</a>
      </div>
    );
  }

  const isCreator = isGroupCreatedHere(groupId) || (!!user?.uid && group.createdBy === user.uid);
  const showBanner = !bannerDismissed && !isCreator;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-paper/95 backdrop-blur-md sticky top-0 z-30 border-b border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 pt-4 pb-3">
            <div className="flex items-center gap-3 min-w-0">
              <a href="/en/" title="EquiFlow home" className="flex-shrink-0 transition-transform duration-300 ease-spring hover:-rotate-6">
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
                <span className="hidden sm:inline">Invite</span>
              </button>
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setShowMenu(prev => !prev)}
                  className="btn-icon"
                  aria-label="More options"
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
                      Edit group
                    </button>
                    <InstallButton onDone={() => setShowMenu(false)} />
                    <hr className="dash my-1 mx-2" />
                    <button
                      onClick={() => { setShowDeleteConfirm(true); setShowMenu(false); }}
                      className="menu-item is-danger"
                    >
                      <Icon name="trash" className="w-[18px] h-[18px]" />
                      Delete group
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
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

      {/* Acquisition banner: shown to guests, not to the creator */}
      {showBanner && (
        <div className="bg-marker-soft border-b border-[#efdc9a]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-3 text-sm">
            <p className="flex-1 text-ink">
              Organised with <strong>EquiFlow</strong>: free, no sign-up, no limits.{' '}
              <a
                href={createGroupUrlEn('group_banner')}
                className="font-semibold underline underline-offset-2 decoration-2 hover:decoration-ink whitespace-nowrap"
              >
                Create my own group →
              </a>
            </p>
            <button
              onClick={() => { dismissBanner(groupId); setBannerDismissed(true); }}
              className="btn-icon !w-8 !h-8"
              aria-label="Hide this message"
              title="Hide"
            >
              <Icon name="close" className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Content */}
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

      {/* Add button */}
      {activeTab === 'expenses' && participants.length > 0 && (
        <button
          onClick={() => setShowAddExpense(true)}
          className="fab"
        >
          <Icon name="plus" strokeWidth={2.25} />
          Expense
        </button>
      )}

      {/* Modals */}
      {showShareModal && (
        <ShareGroupModal
          onClose={() => setShowShareModal(false)}
          shareLink={`${window.location.origin}/en/group/${groupId}`}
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
              <h2 className="font-display text-2xl font-bold text-ink mb-2">Delete this group?</h2>
              <p className="text-ink-soft text-sm mb-6">
                This cannot be undone. The group and all its data will no longer be accessible.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteGroup}
                  disabled={deleting}
                  className="btn-danger flex-1"
                >
                  {deleting ? 'Deleting…' : 'Delete'}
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
