import React, { useState, useEffect } from 'react';
import Nui from '../../util/Nui';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import moment from 'moment';

export default () => {
	const [bans, setBans] = useState([]);
	const [loading, setLoading] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [filterType, setFilterType] = useState('all');

	useEffect(() => {
		fetchBans();
	}, []);

	const fetchBans = async () => {
		try {
			const response = await Nui.send('GetBanList');
			if (response) {
				setBans(response);
			}
		} catch (err) {
			console.error('Failed to fetch bans:', err);
		}
	};

	const handleUnban = async (banId) => {
		setLoading(true);
		try {
			const response = await Nui.send('UnbanPlayer', { banId });
			if (response?.success) {
				toast.success('Player unbanned successfully');
				fetchBans();
			} else {
				toast.error('Failed to unban player');
			}
		} catch (err) {
			toast.error('An error occurred');
		} finally {
			setLoading(false);
		}
	};

	const getBanStatus = (ban) => {
		if (ban.length === -1) return 'Permanent';
		const expiryDate = moment(ban.timestamp).add(ban.length, 'days');
		if (moment().isAfter(expiryDate)) return 'Expired';
		return `Expires ${expiryDate.fromNow()}`;
	};

	const filteredBans = bans
		.filter(ban => {
			if (filterType === 'active') {
				if (ban.length === -1) return true;
				const expiryDate = moment(ban.timestamp).add(ban.length, 'days');
				return moment().isBefore(expiryDate);
			}
			if (filterType === 'expired') {
				if (ban.length === -1) return false;
				const expiryDate = moment(ban.timestamp).add(ban.length, 'days');
				return moment().isAfter(expiryDate);
			}
			return true;
		})
		.filter(ban =>
			searchTerm === '' ||
			ban.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			ban.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			ban.identifier?.toLowerCase().includes(searchTerm.toLowerCase())
		);

	return (
		<div className="p-6 space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold text-white">Ban Management</h1>
				<button
					onClick={fetchBans}
					className="px-4 py-2 bg-secondary-light hover:bg-secondary text-white rounded-lg transition-colors"
				>
					<FontAwesomeIcon icon={['fas', 'sync-alt']} className="mr-2" />
					Refresh
				</button>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<div className="bg-secondary-light rounded-lg p-4">
					<div className="text-sm text-gray-400">Total Bans</div>
					<div className="text-2xl font-bold text-white mt-1">{bans.length}</div>
				</div>
				<div className="bg-secondary-light rounded-lg p-4">
					<div className="text-sm text-gray-400">Active Bans</div>
					<div className="text-2xl font-bold text-red-500 mt-1">
						{bans.filter(b => {
							if (b.length === -1) return true;
							const expiryDate = moment(b.timestamp).add(b.length, 'days');
							return moment().isBefore(expiryDate);
						}).length}
					</div>
				</div>
				<div className="bg-secondary-light rounded-lg p-4">
					<div className="text-sm text-gray-400">Permanent Bans</div>
					<div className="text-2xl font-bold text-orange-500 mt-1">
						{bans.filter(b => b.length === -1).length}
					</div>
				</div>
			</div>

			<div className="flex flex-col md:flex-row gap-4">
				<div className="flex-1">
					<input
						type="text"
						placeholder="Search by name, reason, or identifier..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="w-full px-4 py-2 bg-secondary-light border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
					/>
				</div>
				<div className="flex space-x-2">
					<button
						onClick={() => setFilterType('all')}
						className={`px-4 py-2 rounded-lg transition-colors ${
							filterType === 'all' ? 'bg-primary text-white' : 'bg-secondary-light text-gray-300 hover:bg-secondary'
						}`}
					>
						All
					</button>
					<button
						onClick={() => setFilterType('active')}
						className={`px-4 py-2 rounded-lg transition-colors ${
							filterType === 'active' ? 'bg-primary text-white' : 'bg-secondary-light text-gray-300 hover:bg-secondary'
						}`}
					>
						Active
					</button>
					<button
						onClick={() => setFilterType('expired')}
						className={`px-4 py-2 rounded-lg transition-colors ${
							filterType === 'expired' ? 'bg-primary text-white' : 'bg-secondary-light text-gray-300 hover:bg-secondary'
						}`}
					>
						Expired
					</button>
				</div>
			</div>

			<div className="bg-secondary-light rounded-lg overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full">
						<thead className="bg-secondary">
							<tr>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
									Player
								</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
									Reason
								</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
									Banned By
								</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
									Date
								</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
									Status
								</th>
								<th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
									Actions
								</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-700">
							{filteredBans.length === 0 ? (
								<tr>
									<td colSpan="6" className="px-6 py-8 text-center text-gray-400">
										No bans found
									</td>
								</tr>
							) : (
								filteredBans.map((ban) => (
									<tr key={ban.id} className="hover:bg-secondary transition-colors">
										<td className="px-6 py-4">
											<div className="text-sm font-medium text-white">{ban.name || 'Unknown'}</div>
											<div className="text-xs text-gray-400">{ban.identifier}</div>
										</td>
										<td className="px-6 py-4">
											<div className="text-sm text-gray-300 max-w-xs truncate">{ban.reason}</div>
										</td>
										<td className="px-6 py-4">
											<div className="text-sm text-gray-300">{ban.bannedBy || 'System'}</div>
										</td>
										<td className="px-6 py-4">
											<div className="text-sm text-gray-400">
												{moment(ban.timestamp).format('MM/DD/YYYY HH:mm')}
											</div>
										</td>
										<td className="px-6 py-4">
											<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
												ban.length === -1 ? 'bg-red-900 text-red-200' : 
												moment().isAfter(moment(ban.timestamp).add(ban.length, 'days')) ? 
												'bg-gray-700 text-gray-300' : 'bg-orange-900 text-orange-200'
											}`}>
												{getBanStatus(ban)}
											</span>
										</td>
										<td className="px-6 py-4 text-right">
											<button
												onClick={() => handleUnban(ban.id)}
												disabled={loading}
												className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors disabled:opacity-50"
											>
												<FontAwesomeIcon icon={['fas', 'unlock']} className="mr-1" />
												Unban
											</button>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
};
