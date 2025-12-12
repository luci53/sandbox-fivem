import React, { useState, useEffect } from 'react';
import Nui from '../../util/Nui';
import { toast } from 'react-toastify';

export default () => {
	const [config, setConfig] = useState({
		serverName: '',
		maxPlayers: 64,
		queueEnabled: true,
		whitelistEnabled: false,
	});
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		fetchConfig();
	}, []);

	const fetchConfig = async () => {
		try {
			const response = await Nui.send('GetServerConfig');
			if (response) {
				setConfig(response);
			}
		} catch (err) {
			console.error('Failed to fetch server config:', err);
		}
	};

	const handleSave = async () => {
		setLoading(true);
		try {
			const response = await Nui.send('UpdateServerConfig', config);
			if (response?.success) {
				toast.success('Server configuration updated successfully');
			} else {
				toast.error('Failed to update server configuration');
			}
		} catch (err) {
			toast.error('An error occurred while updating configuration');
		} finally {
			setLoading(false);
		}
	};

	const handleChange = (key, value) => {
		setConfig(prev => ({ ...prev, [key]: value }));
	};

	return (
		<div className="p-6 space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold text-white">Server Configuration</h1>
				<button
					onClick={handleSave}
					disabled={loading}
					className="px-6 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
				>
					{loading ? 'Saving...' : 'Save Changes'}
				</button>
			</div>

			<div className="bg-secondary-light rounded-lg p-6 space-y-6">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-300">
							Server Name
						</label>
						<input
							type="text"
							value={config.serverName}
							onChange={(e) => handleChange('serverName', e.target.value)}
							className="w-full px-4 py-2 bg-secondary border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
							placeholder="Enter server name"
						/>
					</div>

					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-300">
							Max Players
						</label>
						<input
							type="number"
							value={config.maxPlayers}
							onChange={(e) => handleChange('maxPlayers', parseInt(e.target.value))}
							className="w-full px-4 py-2 bg-secondary border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
							min="1"
							max="1024"
						/>
					</div>

					<div className="space-y-2">
						<label className="flex items-center space-x-2 cursor-pointer">
							<input
								type="checkbox"
								checked={config.queueEnabled}
								onChange={(e) => handleChange('queueEnabled', e.target.checked)}
								className="w-5 h-5 text-primary bg-secondary border-gray-700 rounded focus:ring-primary"
							/>
							<span className="text-sm font-medium text-gray-300">Enable Queue System</span>
						</label>
					</div>

					<div className="space-y-2">
						<label className="flex items-center space-x-2 cursor-pointer">
							<input
								type="checkbox"
								checked={config.whitelistEnabled}
								onChange={(e) => handleChange('whitelistEnabled', e.target.checked)}
								className="w-5 h-5 text-primary bg-secondary border-gray-700 rounded focus:ring-primary"
							/>
							<span className="text-sm font-medium text-gray-300">Enable Whitelist</span>
						</label>
					</div>
				</div>

				<div className="pt-4 border-t border-gray-700">
					<h3 className="text-lg font-semibold text-white mb-4">Server Information</h3>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<div className="bg-secondary rounded-lg p-4">
							<div className="text-sm text-gray-400">Server Version</div>
							<div className="text-xl font-bold text-white mt-1">1.0.0</div>
						</div>
						<div className="bg-secondary rounded-lg p-4">
							<div className="text-sm text-gray-400">Framework</div>
							<div className="text-xl font-bold text-white mt-1">Sandbox RP</div>
						</div>
						<div className="bg-secondary rounded-lg p-4">
							<div className="text-sm text-gray-400">Status</div>
							<div className="text-xl font-bold text-green-500 mt-1">Online</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
