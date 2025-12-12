import React, { useState, useEffect } from 'react';
import Nui from '../../util/Nui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import moment from 'moment';

export default () => {
	const [logs, setLogs] = useState([]);
	const [loading, setLoading] = useState(false);
	const [filter, setFilter] = useState('all');
	const [searchTerm, setSearchTerm] = useState('');
	const [autoRefresh, setAutoRefresh] = useState(true);

	useEffect(() => {
		fetchLogs();
		let interval;
		if (autoRefresh) {
			interval = setInterval(fetchLogs, 5000);
		}
		return () => {
			if (interval) clearInterval(interval);
		};
	}, [autoRefresh]);

	const fetchLogs = async () => {
		try {
			const response = await Nui.send('GetServerLogs', { limit: 100 });
			if (response) {
				setLogs(response);
			}
		} catch (err) {
			console.error('Failed to fetch logs:', err);
		}
	};

	const getLogTypeIcon = (type) => {
		switch (type) {
			case 'player':
				return ['fas', 'user'];
			case 'admin':
				return ['fas', 'shield-halved'];
			case 'server':
				return ['fas', 'server'];
			case 'error':
				return ['fas', 'triangle-exclamation'];
			default:
				return ['fas', 'circle-info'];
		}
	};

	const getLogTypeColor = (type) => {
		switch (type) {
			case 'player':
				return 'text-blue-500';
			case 'admin':
				return 'text-yellow-500';
			case 'server':
				return 'text-green-500';
			case 'error':
				return 'text-red-500';
			default:
				return 'text-gray-500';
		}
	};

	const filteredLogs = logs
		.filter(log => filter === 'all' || log.type === filter)
		.filter(log => 
			searchTerm === '' || 
			log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
			log.source?.toLowerCase().includes(searchTerm.toLowerCase())
		);

	return (
		<div className="p-6 space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold text-white">Server Logs & Monitoring</h1>
				<div className="flex items-center space-x-3">
					<label className="flex items-center space-x-2 cursor-pointer">
						<input
							type="checkbox"
							checked={autoRefresh}
							onChange={(e) => setAutoRefresh(e.target.checked)}
							className="w-4 h-4 text-primary bg-secondary border-gray-700 rounded focus:ring-primary"
						/>
						<span className="text-sm text-gray-300">Auto-refresh</span>
					</label>
					<button
						onClick={fetchLogs}
						className="px-4 py-2 bg-secondary-light hover:bg-secondary text-white rounded-lg transition-colors"
					>
						<FontAwesomeIcon icon={['fas', 'sync-alt']} className="mr-2" />
						Refresh
					</button>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-5 gap-4">
				<button
					onClick={() => setFilter('all')}
					className={`p-4 rounded-lg transition-colors ${
						filter === 'all' ? 'bg-primary text-white' : 'bg-secondary-light hover:bg-secondary text-gray-300'
					}`}
				>
					<div className="text-sm">All Logs</div>
					<div className="text-2xl font-bold mt-1">{logs.length}</div>
				</button>
				<button
					onClick={() => setFilter('player')}
					className={`p-4 rounded-lg transition-colors ${
						filter === 'player' ? 'bg-primary text-white' : 'bg-secondary-light hover:bg-secondary text-gray-300'
					}`}
				>
					<div className="text-sm">Player Actions</div>
					<div className="text-2xl font-bold mt-1">{logs.filter(l => l.type === 'player').length}</div>
				</button>
				<button
					onClick={() => setFilter('admin')}
					className={`p-4 rounded-lg transition-colors ${
						filter === 'admin' ? 'bg-primary text-white' : 'bg-secondary-light hover:bg-secondary text-gray-300'
					}`}
				>
					<div className="text-sm">Admin Actions</div>
					<div className="text-2xl font-bold mt-1">{logs.filter(l => l.type === 'admin').length}</div>
				</button>
				<button
					onClick={() => setFilter('server')}
					className={`p-4 rounded-lg transition-colors ${
						filter === 'server' ? 'bg-primary text-white' : 'bg-secondary-light hover:bg-secondary text-gray-300'
					}`}
				>
					<div className="text-sm">Server Events</div>
					<div className="text-2xl font-bold mt-1">{logs.filter(l => l.type === 'server').length}</div>
				</button>
				<button
					onClick={() => setFilter('error')}
					className={`p-4 rounded-lg transition-colors ${
						filter === 'error' ? 'bg-primary text-white' : 'bg-secondary-light hover:bg-secondary text-gray-300'
					}`}
				>
					<div className="text-sm">Errors</div>
					<div className="text-2xl font-bold mt-1 text-red-500">{logs.filter(l => l.type === 'error').length}</div>
				</button>
			</div>

			<div className="bg-secondary-light rounded-lg p-4">
				<input
					type="text"
					placeholder="Search logs..."
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					className="w-full px-4 py-2 bg-secondary border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
				/>
			</div>

			<div className="bg-secondary-light rounded-lg overflow-hidden">
				<div className="max-h-[600px] overflow-y-auto">
					{filteredLogs.length === 0 ? (
						<div className="p-8 text-center text-gray-400">
							No logs found
						</div>
					) : (
						<div className="divide-y divide-gray-700">
							{filteredLogs.map((log, index) => (
								<div key={index} className="p-4 hover:bg-secondary transition-colors">
									<div className="flex items-start space-x-4">
										<div className={`flex-shrink-0 ${getLogTypeColor(log.type)}`}>
											<FontAwesomeIcon icon={getLogTypeIcon(log.type)} size="lg" />
										</div>
										<div className="flex-1 min-w-0">
											<div className="flex items-center justify-between">
												<div className="text-sm font-medium text-white">{log.message}</div>
												<div className="text-xs text-gray-400">
													{moment(log.timestamp).format('HH:mm:ss')}
												</div>
											</div>
											{log.source && (
												<div className="text-sm text-gray-400 mt-1">
													Source: {log.source}
												</div>
											)}
											{log.details && (
												<div className="text-xs text-gray-500 mt-2 font-mono">
													{log.details}
												</div>
											)}
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};
