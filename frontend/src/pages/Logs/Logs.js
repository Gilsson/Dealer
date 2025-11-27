import React, { useState, useEffect } from 'react';
import { userApi } from '../axios_config';
import { toast } from 'sonner';
import { usePage } from '../usePage';
import Loader from '../../components/Loader/Loader';
import './Logs.css';
import { dateTimeFormatter } from '../../utils/formatters';

const API_URL = "http://localhost:3001";

const LogsPage = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(0);
    const [sortOrder, setSortOrder] = useState('desc');
    const { currentPage, goToPage, prevPage, nextPage } = usePage('logs');
    const itemsPerPage = 15;

    const [usersList, setUsersList] = useState([]);
    const [actionsList, setActionsList] = useState([]);
    const [filters, setFilters] = useState({ userId: '', actionName: '' });

    useEffect(() => {
        const fetchFilterData = async () => {
            try {
                const [usersRes, actionsRes] = await Promise.all([
                    userApi.get(`${API_URL}/users`),
                    userApi.get(`${API_URL}/logs/actions`)
                ]);
                setUsersList(usersRes.data);
                setActionsList(actionsRes.data);
            } catch (error) {
                toast.error("Failed to load filter options.");
            }
        };
        fetchFilterData();
    }, []);

    useEffect(() => {
        const fetchLogs = async () => {
            setLoading(true);
            try {
                const response = await userApi.get(`${API_URL}/logs`, {
                    params: {
                        page: currentPage,
                        limit: itemsPerPage,
                        sortOrder: sortOrder,
                        userId: filters.userId || null,
                        actionName: filters.actionName || null,
                    },
                    withCredentials: true,
                });
                setLogs(response.data.items || []);
                setTotalPages(response.data.totalPages || 0);
            } catch (error) {
                toast.error('Failed to load logs.');
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, [currentPage, sortOrder, filters]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const renderLogDescription = (log) => {
        const { action_name, payload, description } = log;

        if (!payload || Object.keys(payload).length === 0) {
            return description || <span className="text-muted">No details</span>;
        }

        switch (action_name) {
            case 'add to basket':
                return (
                    <span>
                        Added <b>{payload.amount}</b> units of Car ID {payload.car_id} to basket
                    </span>
                );
            case 'add to order':
                return (
                    <span>
                        Added <b>{payload.amount}</b> units of Car ID {payload.car_id} to Order #{payload.order_id}
                    </span>
                );
            case 'create order':
                return (
                    <span>
                        Created Order <b>#{payload.order_id}</b> (Status ID: {payload.status_id})
                    </span>
                );

            case 'make payment':
                return (
                    <span>
                        Paid <b>{payload.amount}</b> for Order #{payload.order_id}
                    </span>
                );

            case 'add review':
                return (
                    <span>
                        Reviewed Car ID {payload.car_id}: <b>{payload.rating} Stars</b> 
                        <br/><small>"{payload.comment}"</small>
                    </span>
                );

            case 'user created':
                return (
                    <span>
                        User Registered: {payload.first_name} {payload.last_name} ({payload.email})
                    </span>
                );

            case 'change role':
                return (
                    <span>
                        Changed Role from ID {payload.old_role_id} to <b>{payload.new_role_id}</b>
                    </span>
                );

            default:
                return <code>{JSON.stringify(payload)}</code>;
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="logs-page">
            <div className="logs-header">
                <h2>System Logs</h2>
                <button className="btn btn-secondary" onClick={() => setSortOrder(s => s === 'desc' ? 'asc' : 'desc')}>
                    Sort ({sortOrder === 'desc' ? 'Newest ↓' : 'Oldest ↑'})
                </button>
            </div>

            <div className="logs-filters">
                <div className="filter-group">
                    <label htmlFor="user-filter">Filter by User</label>
                    <select id="user-filter" name="userId" value={filters.userId} onChange={handleFilterChange} className="filter-select">
                        <option value="">All Users</option>
                        {usersList.map(user => (
                            <option key={user.id} value={user.id}>{user.email}</option>
                        ))}
                    </select>
                </div>
                <div className="filter-group">
                    <label htmlFor="action-filter">Filter by Action</label>
                    <select id="action-filter" name="actionName" value={filters.actionName} onChange={handleFilterChange} className="filter-select">
                        <option value="">All Actions</option>
                        {actionsList.map(action => (
                            <option key={action.id} value={action.name}>{action.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            <table className="logs-table">
                <thead>
                    <tr>
                        <th>Timestamp</th>
                        <th>User</th>
                        <th>Action</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    {logs.map(log => (
                        <tr key={log.id}>
                            <td>{dateTimeFormatter.format(new Date(log.timestamp))}</td>
                            <td>{log.user_email}</td>
                            <td>
                                <span className={`badge badge-${log.action_name.replace(/\s+/g, '-')}`}>
                                    {log.action_name}
                                </span>
                            </td>
                            <td>{renderLogDescription(log)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="pagination">
                <button className="pagination-button" onClick={prevPage} disabled={currentPage === 1}>Prev</button>
                {[...Array(totalPages)].map((_, index) => (
                <button
                    key={index + 1}
                    className={`pagination-button ${index + 1 === currentPage ? 'active' : ''}`}
                    onClick={() => goToPage(index + 1)}
                >
                    {index + 1}
                </button>
                ))}
                <button className="pagination-button" onClick={nextPage} disabled={currentPage === totalPages}>Next</button>
            </div>
        </div>
    );
};

export default LogsPage;