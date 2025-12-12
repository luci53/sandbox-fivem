import React, { useState } from 'react';
import Nui from '../../util/Nui';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default () => {
	const [command, setCommand] = useState('');
	const [output, setOutput] = useState([]);
	const [loading, setLoading] = useState(false);

	const commonCommands = [
		{ name: 'Restart Resource', command: 'restart ', icon: 'rotate-right' },
		{ name: 'Stop Resource', command: 'stop ', icon: 'stop' },
		{ name: 'Start Resource', command: 'start ', icon: 'play' },
		{ name: 'Refresh Resources', command: 'refresh', icon: 'sync-alt' },
		{ name: 'Server Status', command: 'status', icon: 'server' },
		{ name: 'List Resources', command: 'list', icon: 'list' },
	];

	const handleExecute = async () => {
		if (!command.trim()) {
			toast.error('Please enter a command');
			return;
		}

		setLoading(true);
		try {
			const response = await Nui.send('ExecuteCommand', { command });
			if (response?.success) {
				setOutput(prev => [
					{
						type: 'command',
						text: command,
						timestamp: new Date(),
					},
					{
						type: 'response',
						text: response.output || 'Command executed successfully',
						timestamp: new Date(),
					},
					...prev
				]);
				toast.success('Command executed');
				setCommand('');
			} else {
				setOutput(prev => [
					{
						type: 'command',
						text: command,
						timestamp: new Date(),
					},
					{
						type: 'error',
						text: response?.error || 'Command execution failed',
						timestamp: new Date(),
					},
					...prev
				]);
				toast.error('Command failed');
			}
		} catch (err) {
			toast.error('An error occurred');
		} finally {
			setLoading(false);
		}
	};

	const handleKeyPress = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleExecute();
		}
	};

	const clearOutput = () => {
		setOutput([]);
		toast.info('Output cleared');
	};

	return (
		<div className="p-6 space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-3xl font-bold text-white">Command Execution</h1>
				<button
					onClick={clearOutput}
					className="px-4 py-2 bg-secondary-light hover:bg-secondary text-white rounded-lg transition-colors"
				>
					<FontAwesomeIcon icon={['fas', 'trash']} className="mr-2" />
					Clear Output
				</button>
			</div>

			<div className="bg-yellow-900 border border-yellow-600 rounded-lg p-4">
				<div className="flex items-center">
					<FontAwesomeIcon icon={['fas', 'triangle-exclamation']} className="text-yellow-500 mr-3" />
					<div className="text-sm text-yellow-200">
						<strong>Warning:</strong> Execute commands with caution. Incorrect commands can affect server performance or stability.
					</div>
				</div>
			</div>

			<div className="bg-secondary-light rounded-lg p-6 space-y-4">
				<h3 className="text-lg font-semibold text-white mb-4">Quick Commands</h3>
				<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
					{commonCommands.map((cmd) => (
						<button
							key={cmd.command}
							onClick={() => setCommand(cmd.command)}
							className="flex flex-col items-center justify-center p-4 bg-secondary hover:bg-secondary-dark rounded-lg transition-colors"
						>
							<FontAwesomeIcon icon={['fas', cmd.icon]} className="text-primary text-2xl mb-2" />
							<span className="text-xs text-gray-300 text-center">{cmd.name}</span>
						</button>
					))}
				</div>
			</div>

			<div className="bg-secondary-light rounded-lg p-6 space-y-4">
				<h3 className="text-lg font-semibold text-white">Command Input</h3>
				<div className="flex space-x-2">
					<input
						type="text"
						value={command}
						onChange={(e) => setCommand(e.target.value)}
						onKeyPress={handleKeyPress}
						placeholder="Enter command (e.g., restart sandbox-admin)"
						className="flex-1 px-4 py-3 bg-secondary border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary font-mono"
					/>
					<button
						onClick={handleExecute}
						disabled={loading || !command.trim()}
						className="px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{loading ? (
							<FontAwesomeIcon icon={['fas', 'spinner']} spin />
						) : (
							<FontAwesomeIcon icon={['fas', 'play']} />
						)}
					</button>
				</div>
				<div className="text-xs text-gray-400">
					Press Enter to execute. Use common FiveM server commands.
				</div>
			</div>

			<div className="bg-secondary-light rounded-lg overflow-hidden">
				<div className="bg-secondary px-6 py-3 border-b border-gray-700">
					<h3 className="text-lg font-semibold text-white">Output Console</h3>
				</div>
				<div className="p-4 max-h-[500px] overflow-y-auto font-mono text-sm">
					{output.length === 0 ? (
						<div className="text-center text-gray-400 py-8">
							No output yet. Execute a command to see results.
						</div>
					) : (
						<div className="space-y-3">
							{output.map((item, index) => (
								<div key={index} className="space-y-1">
									{item.type === 'command' && (
										<div className="flex items-start space-x-2">
											<span className="text-primary">$</span>
											<span className="text-white">{item.text}</span>
										</div>
									)}
									{item.type === 'response' && (
										<div className="flex items-start space-x-2 pl-4">
											<span className="text-green-500">→</span>
											<span className="text-green-400">{item.text}</span>
										</div>
									)}
									{item.type === 'error' && (
										<div className="flex items-start space-x-2 pl-4">
											<span className="text-red-500">✗</span>
											<span className="text-red-400">{item.text}</span>
										</div>
									)}
								</div>
							))}
						</div>
					)}
				</div>
			</div>

			<div className="bg-secondary-light rounded-lg p-6">
				<h3 className="text-lg font-semibold text-white mb-4">Common Commands Reference</h3>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
					<div>
						<div className="text-gray-400 mb-2">Resource Management:</div>
						<ul className="space-y-1 text-gray-300 font-mono">
							<li>• restart [resource-name]</li>
							<li>• stop [resource-name]</li>
							<li>• start [resource-name]</li>
							<li>• refresh</li>
						</ul>
					</div>
					<div>
						<div className="text-gray-400 mb-2">Server Control:</div>
						<ul className="space-y-1 text-gray-300 font-mono">
							<li>• status</li>
							<li>• list</li>
							<li>• sv_maxclients [number]</li>
							<li>• quit</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
};
