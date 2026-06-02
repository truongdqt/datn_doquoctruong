import React from 'react';
import { FaSearch } from 'react-icons/fa';

const Search = ({ setParPage, setSearchValue, searchValue, placeholder = 'Tìm kiếm...' }) => {
    return (
        <div className='flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <label className='flex items-center gap-2 text-sm font-semibold text-slate-600'>
                Hiển thị
                <select
                    onChange={(e) => setParPage(parseInt(e.target.value))}
                    className='rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100'
                    defaultValue='10'
                >
                    <option value='5'>5</option>
                    <option value='10'>10</option>
                    <option value='20'>20</option>
                </select>
                dòng
            </label>

            <div className='relative w-full sm:max-w-sm'>
                <FaSearch className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400' />
                <input
                    onChange={(e) => setSearchValue(e.target.value)}
                    value={searchValue}
                    className='w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100'
                    type='text'
                    placeholder={placeholder}
                />
            </div>
        </div>
    );
};

export default Search;
