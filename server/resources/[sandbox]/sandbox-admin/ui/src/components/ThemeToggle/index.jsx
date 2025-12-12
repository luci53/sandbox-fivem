import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default () => {
	const [theme, setTheme] = useState('dark');

	useEffect(() => {
		const savedTheme = localStorage.getItem('admin-theme') || 'dark';
		setTheme(savedTheme);
		applyTheme(savedTheme);
	}, []);

	const applyTheme = (newTheme) => {
		if (newTheme === 'dark') {
			document.documentElement.classList.add('dark');
		} else {
			document.documentElement.classList.remove('dark');
		}
	};

	const toggleTheme = () => {
		const newTheme = theme === 'dark' ? 'light' : 'dark';
		setTheme(newTheme);
		applyTheme(newTheme);
		localStorage.setItem('admin-theme', newTheme);
	};

	return (
		<button
			onClick={toggleTheme}
			className="p-2 rounded-lg bg-secondary-light hover:bg-secondary transition-colors"
			title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
		>
			<FontAwesomeIcon 
				icon={['fas', theme === 'dark' ? 'sun' : 'moon']} 
				className="text-primary"
			/>
		</button>
	);
};
