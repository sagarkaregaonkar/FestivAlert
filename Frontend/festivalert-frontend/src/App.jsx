import React, { useState, useEffect, useCallback, useReducer } from 'react';
import { Trash2, User, Plus, Calendar, Loader2, Zap } from 'lucide-react';

// API Configuration
const API_BASE_URL = 'http://localhost:8080/api';

// --- Custom Hook for Toast Notifications ---
const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    const newToast = { id, message, type };
    
    setToasts(prev => [...prev, newToast]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000); 
  }, []);

  const ToastContainer = () => (
    <div className="fixed bottom-4 right-4 z-[100] pointer-events-none">
      {toasts.map(toast => {
        const color = toast.type === 'success' ? 'bg-green-600' : 'bg-red-600';
        return (
          <div
            key={toast.id}
            className={`${color} text-white px-5 py-3 rounded-lg shadow-2xl mb-3 
                        transition-all duration-500 ease-in-out transform translate-x-0 pointer-events-auto 
                        hover:scale-105 opacity-95`}
          >
            {toast.message}
          </div>
        );
      })}
    </div>
  );

  return [showToast, ToastContainer];
};

// --- API Helper Function ---
const fetchData = async (endpoint, options = {}, showToast, setIsLoading) => {
    setIsLoading(true);
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        setIsLoading(false);

        if (!response.ok) {
            let errorMessage = `HTTP error! Status: ${response.status}`;
            if (response.status === 404) {
                errorMessage = `Resource not found (404). Check API endpoint: ${endpoint}`;
            } else if (response.status === 500) {
                errorMessage = `Server Error (500). Check Spring Boot console.`;
            }
            throw new Error(errorMessage);
        }

        if (response.status === 204) {
            return null;
        }
        
        return await response.json();

    } catch (error) {
        setIsLoading(false);
        console.error("Fetch error:", error);
        showToast(`API Error: ${error.message}`, 'error');
        return null;
    }
};


// --- App State Reducer ---
const initialState = {
    currentView: 'listEvents',
    selectedUserId: 1, 
    selectedUserEmail: 'default@example.com',
    users: [],
    events: [],
    refetchEventsTrigger: 0,
};

const appReducer = (state, action) => {
    switch (action.type) {
        case 'CHANGE_VIEW':
            return { ...state, currentView: action.payload };
        case 'SET_INITIAL_USERS':
            const initialUser = action.payload.length > 0 
                ? action.payload[0] 
                : { id: 1, email: 'default@example.com' };
            return {
                ...state,
                users: action.payload,
                selectedUserId: initialUser.id,
                selectedUserEmail: initialUser.email,
            };
        case 'FETCH_USERS_SUCCESS':
            const newUsers = action.payload;
            const updatedState = { ...state, users: newUsers };
            
            if (state.users.length === 0 && newUsers.length > 0) {
                 updatedState.selectedUserId = newUsers[0].id;
                 updatedState.selectedUserEmail = newUsers[0].email;
            }
            return updatedState;

        case 'FETCH_EVENTS_SUCCESS':
            return { ...state, events: action.payload };
        case 'SET_SELECTED_USER':
            return { 
                ...state, 
                selectedUserId: action.payload.id,
                selectedUserEmail: action.payload.email,
            };
        case 'REFETCH_EVENTS':
            return { ...state, refetchEventsTrigger: state.refetchEventsTrigger + 1 };
        default:
            return state;
    }
};


// --- Sub-Components (Styled for Dark Mode) ---

const LoadingSpinner = () => (
    <div className="flex justify-center items-center py-20 text-cyan-400">
        <Loader2 className="animate-spin mr-3 h-8 w-8" />
        <span className="text-xl font-medium">Loading data...</span>
    </div>
);

const UserManagement = ({ state, dispatch, showToast, setIsLoading }) => {
    const { users, selectedUserId, selectedUserEmail } = state;

    const handleCreateUser = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');

        if (!name || !email) {
            showToast("Name and Email are required.", 'error');
            return;
        }

        const newUser = await fetchData('/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        }, showToast, setIsLoading);

        if (newUser) {
            showToast(`User '${newUser.name}' created successfully! ID: ${newUser.id}`, 'success');
            e.target.reset();
            dispatch({ type: 'FETCH_USERS_SUCCESS', payload: [...users, newUser] });
        }
    };

    const handleUserSelect = (e) => {
        const [id, email] = e.target.value.split('|');
        dispatch({ 
            type: 'SET_SELECTED_USER', 
            payload: { 
                id: parseInt(id), 
                email: email
            } 
        });
        showToast(`Active user changed to: ${email}`, 'success');
    };

    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-xl border border-gray-700 transition duration-300">
            <h2 className="text-2xl font-semibold text-cyan-400 mb-6 border-b border-gray-700 pb-2 flex items-center">
                <User className="w-6 h-6 mr-2" /> User Management
            </h2>

            {/* User Selector Card */}
            <div className="mb-8 bg-indigo-900/50 p-5 rounded-xl shadow-inner border border-indigo-700 transition duration-300">
                <h3 className="text-xl font-medium text-cyan-400 mb-3 flex items-center"><Zap className="w-5 h-5 mr-2"/> Select Active User</h3>
                <label htmlFor="user-select" className="block text-sm font-medium text-gray-400 mb-1">
                    Current User for Event Creation:
                </label>
                <select 
                    id="user-select" 
                    onChange={handleUserSelect}
                    value={users.length > 0 ? `${selectedUserId}|${selectedUserEmail}` : ''}
                    className="w-full md:w-1/2 p-3 border border-gray-700 bg-gray-900 text-white rounded-lg focus:ring-cyan-500 focus:border-cyan-500 shadow-lg transition duration-300"
                >
                    {users.length === 0 ? (
                        <option value="" disabled>No users found</option>
                    ) : (
                        users.map(user => (
                            <option key={user.id} value={`${user.id}|${user.email}`}>
                                ID {user.id}: {user.email} ({user.name})
                            </option>
                        ))
                    )}
                </select>
            </div>

            {/* Create New User Form */}
            <div className="mt-8">
                <h3 className="text-xl font-medium text-gray-100 mb-4 border-b border-gray-700 pb-2">Create New User</h3>
                <form onSubmit={handleCreateUser} className="space-y-4 max-w-lg">
                    <div>
                        <label htmlFor="new-user-name" className="block text-sm font-medium text-gray-400">Name</label>
                        <input type="text" id="new-user-name" name="name" required className="mt-1 block w-full p-3 border border-gray-700 bg-gray-900 text-white rounded-lg shadow-inner focus:ring-cyan-500 focus:border-cyan-500 transition duration-300" />
                    </div>
                    <div>
                        <label htmlFor="new-user-email" className="block text-sm font-medium text-gray-400">Email (Real Notification Target)</label>
                        <input type="email" id="new-user-email" name="email" required className="mt-1 block w-full p-3 border border-gray-700 bg-gray-900 text-white rounded-lg shadow-inner focus:ring-cyan-500 focus:border-cyan-500 transition duration-300" />
                    </div>
                    <button type="submit" className="w-full md:w-auto bg-cyan-600 hover:bg-cyan-700 text-gray-900 font-extrabold py-3 px-6 rounded-lg shadow-cyan-500/50 shadow-md transition duration-300 ease-in-out transform hover:scale-[1.02]">
                        Create User
                    </button>
                </form>
            </div>
        </div>
    );
};

const CreateEvent = ({ state, dispatch, showToast, setIsLoading }) => {
    const { users, selectedUserId, selectedUserEmail } = state;

    if (users.length === 0) {
        return (
            <div className="bg-red-900/50 p-6 rounded-xl shadow-xl text-red-300 border border-red-700">
                <p className="font-bold mb-2 text-lg">🚨 No Users Available</p>
                <p>You must create at least one user before you can schedule an event. Go to the "Manage Users" tab first!</p>
            </div>
        );
    }

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const eventData = {
            name: formData.get('name'),
            date: formData.get('date'),
            category: formData.get('category'),
            giftSuggestion: formData.get('giftSuggestion')
        };
        
        if (!eventData.name || !eventData.date) {
            showToast("Event Name and Date are required.", 'error');
            return;
        }

        if (!selectedUserId) {
            showToast("Please select a User ID before creating an event.", 'error');
            return;
        }

        const newEvent = await fetchData(`/events/user/${selectedUserId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData)
        }, showToast, setIsLoading);

        if (newEvent) {
            showToast(`Event '${newEvent.name}' created! Confirmation email sent to ${selectedUserEmail}.`, 'success');
            e.target.reset();
            dispatch({ type: 'REFETCH_EVENTS' });
            dispatch({ type: 'CHANGE_VIEW', payload: 'listEvents' }); 
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-xl border border-gray-700 transition duration-300">
            <h2 className="text-2xl font-semibold text-cyan-400 mb-6 border-b border-gray-700 pb-2 flex items-center">
                <Plus className="w-6 h-6 mr-2" /> Schedule New Event
            </h2>
            
            <div className="mb-6 p-4 bg-indigo-900/50 border border-indigo-700 rounded-lg text-indigo-300 transition duration-300">
                Event will be created for: 
                <span className="font-bold text-cyan-400">{selectedUserEmail} (ID: {selectedUserId})</span>.
                <br />
                <button 
                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'userManagement' })}
                    className="text-indigo-400 hover:text-indigo-300 underline text-sm transition duration-300"
                >
                    Change User
                </button>
            </div>
            
            <form onSubmit={handleCreateEvent} className="space-y-6 max-w-xl">
                <div>
                    <label htmlFor="event-name" className="block text-sm font-medium text-gray-400">Event Name</label>
                    <input type="text" id="event-name" name="name" required className="mt-1 block w-full p-3 border border-gray-700 bg-gray-900 text-white rounded-lg shadow-inner focus:ring-cyan-500 focus:border-cyan-500 transition duration-300" />
                </div>
                
                <div>
                    <label htmlFor="event-date" className="block text-sm font-medium text-gray-400">Date</label>
                    <input type="date" id="event-date" name="date" required className="mt-1 block w-full p-3 border border-gray-700 bg-gray-900 text-white rounded-lg shadow-inner focus:ring-cyan-500 focus:border-cyan-500 transition duration-300" />
                </div>
                
                <div>
                    <label htmlFor="event-category" className="block text-sm font-medium text-gray-400">Category</label>
                    <select id="event-category" name="category" defaultValue="Birthday" className="mt-1 block w-full p-3 border border-gray-700 bg-gray-900 text-white rounded-lg shadow-inner focus:ring-cyan-500 focus:border-cyan-500 transition duration-300">
                        <option value="Birthday">Birthday</option>
                        <option value="Holiday">Holiday</option>
                        <option value="Anniversary">Anniversary</option>
                        <option value="Work">Work</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="gift-suggestion" className="block text-sm font-medium text-gray-400">Gift Suggestion</label>
                    <input type="text" id="gift-suggestion" name="giftSuggestion" placeholder="E.g., Buy a book or concert tickets" className="mt-1 block w-full p-3 border border-gray-700 bg-gray-900 text-white rounded-lg shadow-inner focus:ring-cyan-500 focus:border-cyan-500 transition duration-300" />
                </div>

                <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-gray-900 font-extrabold py-3 px-6 rounded-lg shadow-cyan-500/50 shadow-md transition duration-300 ease-in-out transform hover:scale-[1.02]">
                    Schedule Event & Send Confirmation
                </button>
            </form>
        </div>
    );
};

const ListEvents = ({ state, dispatch, showToast, setIsLoading }) => {
    const { events } = state;

    const handleDeleteEvent = async (eventId) => {
        if (!window.confirm(`Are you sure you want to delete Event ID ${eventId}?`)) {
            return;
        }
        
        const result = await fetchData(`/events/${eventId}`, {
            method: 'DELETE'
        }, showToast, setIsLoading);

        if (result === null) {
            showToast(`Event ID ${eventId} deleted successfully.`, 'success');
            dispatch({ type: 'REFETCH_EVENTS' });
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-xl border border-gray-700 transition duration-300">
            <h2 className="text-2xl font-semibold text-cyan-400 mb-6 border-b border-gray-700 pb-2 flex items-center">
                <Calendar className="w-6 h-6 mr-2" /> All Scheduled Events ({events.length})
            </h2>
            
            {events.length === 0 ? (
                <div className="text-center py-10 text-gray-500 text-lg">No events have been scheduled yet. Get started by creating one!</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700">
                            <tr>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ID</th>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Event Name</th>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Category</th>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Owner (Email)</th>
                                <th className="px-3 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-gray-800 divide-y divide-gray-700">
                            {events.map(event => (
                                <tr key={event.id} className="hover:bg-gray-700/50 transition duration-200">
                                    <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-cyan-400">{event.id}</td>
                                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-200">{event.name}</td>
                                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-400">{event.date}</td>
                                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-400">{event.category}</td>
                                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-400">{event.user ? event.user.email : 'N/A'}</td>
                                    <td className="px-3 py-3 whitespace-nowrap text-sm font-medium">
                                        <button 
                                            onClick={() => handleDeleteEvent(event.id)}
                                            className="text-red-400 hover:text-red-300 transition-colors bg-red-900/40 hover:bg-red-900/60 p-2 rounded-lg text-xs font-semibold flex items-center transform hover:scale-105 shadow-md"
                                        >
                                            <Trash2 className="w-3 h-3 mr-1" /> Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};


// --- Main Application Component ---
export default function App() {
    const [state, dispatch] = useReducer(appReducer, initialState);
    const [isLoading, setIsLoading] = useState(false);
    const [showToast, ToastContainer] = useToast();
    
    // Auth and Data Fetching
    useEffect(() => {
        const loadUsers = async () => {
            const data = await fetchData('/users', {}, showToast, setIsLoading);
            if (data) {
                dispatch({ type: 'SET_INITIAL_USERS', payload: data });
            }
        };
        loadUsers();
    }, [showToast]);

    useEffect(() => {
        const loadEvents = async () => {
            const data = await fetchData('/events', {}, showToast, setIsLoading);
            if (data) {
                dispatch({ type: 'FETCH_EVENTS_SUCCESS', payload: data });
            }
        };
        loadEvents();
    }, [showToast, state.refetchEventsTrigger]);
    
    
    // Render Content Function
    const renderContent = () => {
        const props = { state: { ...state, isLoading }, dispatch, showToast, setIsLoading };
        
        switch (state.currentView) {
            case 'createEvent':
                return <CreateEvent {...props} />;
            case 'userManagement':
                return <UserManagement {...props} />;
            case 'listEvents':
            default:
                return <ListEvents {...props} />;
        }
    };
    
    // Navigation Button Helper
    const NavButton = ({ view, icon: Icon, label }) => {
        const isActive = state.currentView === view;
        return (
            <button 
                onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: view })}
                className={`tab-button px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-300 flex items-center transform hover:scale-[1.03]
                    ${isActive 
                        ? 'bg-cyan-500 text-gray-900 shadow-xl shadow-cyan-500/30' 
                        : 'text-gray-300 hover:bg-gray-700'}`
                }
            >
                <Icon className="w-4 h-4 mr-2" />
                {label}
            </button>
        );
    };

    return (
        <div className="min-h-screen flex flex-col font-inter bg-gray-900 text-white">
            <ToastContainer />

            {/* Header */}
            <header className="bg-indigo-900 text-white shadow-2xl shadow-indigo-900/50 p-4 sticky top-0 z-10 border-b border-gray-700">
                <div className="max-w-6xl mx-auto flex justify-between items-center">
                    <h1 className="text-3xl font-extrabold text-cyan-400">Festivalert</h1>
                    <div id="current-user-display" className="text-sm font-medium p-2 bg-indigo-700 rounded-full px-4 shadow-inner border border-cyan-500/50">
                        Active User: <span className="font-bold text-cyan-300">{state.selectedUserEmail} (ID: {state.selectedUserId})</span>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-grow p-4 md:p-8">
                <div className="max-w-6xl mx-auto">
                    
                    {/* Navigation Tabs */}
                    <nav className="flex space-x-3 p-3 bg-gray-800 rounded-xl shadow-xl shadow-gray-900/50 mb-8 overflow-x-auto border border-gray-700">
                        <NavButton view="listEvents" icon={Calendar} label="All Events" />
                        <NavButton view="createEvent" icon={Plus} label="Schedule Event" />
                        <NavButton view="userManagement" icon={User} label="Manage Users" />
                    </nav>

                    {/* Dynamic View Container */}
                    <div id="view-container">
                        {isLoading ? <LoadingSpinner /> : renderContent()}
                    </div>
                    
                </div>
            </main>
        </div>
    );
}