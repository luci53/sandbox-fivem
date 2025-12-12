import React, { useState, useEffect } from 'react';
import Nui from '../../util/Nui';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default () => {
	const [resources, setResources] = useState([]);
	const [loading, setLoading] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');

	useEffect(() => {
		fetchResources();
		const interval = setInterval(fetchResources, 10000);
		return () => clearInterval(interval);
	}, []);

	const fetchResources = async () => {
		try {
			const response = await Nui.send('GetResourceList');
			if (response) {
				setResources(response);
			}
		} catch (err) {
			console.error('Failed to fetch resources:', err);
		}
	};

	const handleResourceAction = async (resourceName, action) => {
		setLoading(true);
		try {
			const response = await Nui.send('ResourceAction', { resource: resourceName, action });
			if (response?.success) {
				toast.success(`Resource ${action}ed successfully`);
				fetchResources();
			} else {
				toast.error(`Failed to ${action} resource`);
			}
		} catch (err) {
			toast.error('An error occurred');
		} finally {
			setLoading(false);
		}
	};

	const filteredResources = resources.filter(resource =>
		resource.name.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const getStatusColor = (state) => {
		switch (state) {
			case 'started':
				return 'text-green-500';
			case 'stopped':
				return 'text-red-500';
			case 'starting':
				return 'text-yellow-500';
			default:
				return 'text-gray-500';
		}
	};

	return (
		<div className="p-6 space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold text-white">Resource Management</h1>
				<button
					onClick={fetchResources}
					className="px-4 py-2 bg-secondary-light hover:bg-secondary text-white rounded-lg transition-colors"
				>
					<FontAwesomeIcon icon={['fas', 'sync-alt']} className="mr-2" />
					Refresh
				</button>
			</div>

			<div className="bg-secondary-light rounded-lg p-4">
				<input
					type="text"
					placeholder="Search resources..."
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					className="w-full px-4 py-2 bg-secondary border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
				/>
			</div>

			<div className="bg-secondary-light rounded-lg overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full">
						<thead className="bg-secondary">
							<tr>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
									Resource Name
								</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
									Status
								</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
									Type
								</th>
								<th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
									Actions
								</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-700">
							{filteredResources.length === 0 ? (
								<tr>
									<td colSpan="4" className="px-6 py-8 text-center text-gray-400">
										No resources found
									</td>
								</tr>
							) : (
								filteredResources.map((resource) => (
									<tr key={resource.name} className="hover:bg-secondary transition-colors">
										<td className="px-6 py-4">
											<div className="text-sm font-medium text-white">{resource.name}</div>
										</td>
										<td className="px-6 py-4">
											<span className={`text-sm font-medium ${getStatusColor(resource.state)}`}>
												<FontAwesomeIcon 
													icon={['fas', resource.state === 'started' ? 'circle-check' : 'circle-xmark']} 
													className="mr-2" 
												/>
												{resource.state}
											</span>
										</td>
										<td className="px-6 py-4">
											<span className="text-sm text-gray-400">{resource.type || 'Script'}</span>
										</td>
										<td className="px-6 py-4 text-right space-x-2">
											{resource.state === 'started' ? (
												<>
													<button
														onClick={() => handleResourceAction(resource.name, 'restart')}
														disabled={loading}
														className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white rounded text-sm transition-colors disabled:opacity-50"
													>
														<FontAwesomeIcon icon={['fas', 'rotate-right']} className="mr-1" />
														Restart
													</button>
													<button
														onClick={() => handleResourceAction(resource.name, 'stop')}
														disabled={loading}
														className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors disabled:opacity-50"
													>
														<FontAwesomeIcon icon={['fas', 'stop']} className="mr-1" />
														Stop
													</button>
												</>
											) : (
												<button
													onClick={() => handleResourceAction(resource.name, 'start')}
													disabled={loading}
													className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors disabled:opacity-50"
												>
													<FontAwesomeIcon icon={['fas', 'play']} className="mr-1" />
													Start
												</button>
											)}
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<div className="bg-secondary-light rounded-lg p-4">
					<div className="text-sm text-gray-400">Total Resources</div>
					<div className="text-2xl font-bold text-white mt-1">{resources.length}</div>
				</div>
				<div className="bg-secondary-light rounded-lg p-4">
					<div className="text-sm text-gray-400">Running</div>
					<div className="text-2xl font-bold text-green-500 mt-1">
						{resources.filter(r => r.state === 'started').length}
					</div>
				</div>
				<div className="bg-secondary-light rounded-lg p-4">
					<div className="text-sm text-gray-400">Stopped</div>
					<div className="text-2xl font-bold text-red-500 mt-1">
						{resources.filter(r => r.state === 'stopped').length}
					</div>
				</div>
			</div>
		</div>
	);
};
