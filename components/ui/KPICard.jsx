import React from 'react';
import Card from './Card';
import { ArrowUp, ArrowDown } from '../Icons';

const KPICard = ({ title, value, change, icon: Icon, isPositive }) => (
    <Card className="flex flex-col gap-2 transition-transform hover:-translate-y-1 duration-200">
        <div className="flex justify-between items-center text-slate-400">
            <span className="text-sm font-medium">{title}</span>
            <Icon />
        </div>
        <div className="text-3xl font-bold text-white mt-1">{value}</div>
        <div className="flex items-center text-sm mt-2">
            {isPositive ? <ArrowUp /> : <ArrowDown />}
            <span className={`ml-1 ${isPositive ? 'text-green-500' : 'text-red-500'}`}>{change}%</span>
            <span className="text-slate-500 ml-2">vs last month</span>
        </div>
    </Card>
);

export default KPICard;
