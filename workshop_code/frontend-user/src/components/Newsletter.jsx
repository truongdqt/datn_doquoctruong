import React from 'react';

const Newsletter = () => {
    return (
        <section className="bg-white py-14 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="overflow-hidden rounded-[2rem] bg-slate-950 p-8 text-white sm:p-12 lg:p-16">
                    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                        <div>
                            <p className="text-sm font-black uppercase tracking-[0.28em] text-red-400">Member Club</p>
                            <h2 className="mt-3 text-3xl font-black uppercase leading-tight sm:text-5xl">Nhận ưu đãi thời trang mỗi tuần</h2>
                            <p className="mt-4 max-w-2xl text-base leading-7 text-white/65">
                                Cập nhật bộ sưu tập mới, flash sale và gợi ý phối đồ. Không spam, chỉ gửi thông tin có giá trị cho mua sắm.
                            </p>
                        </div>
                        <form className="rounded-3xl bg-white p-2 sm:flex">
                            <input
                                type="email"
                                placeholder="Nhập email của bạn"
                                className="h-14 min-w-0 flex-1 rounded-2xl px-5 text-slate-950 outline-none"
                            />
                            <button type="button" className="mt-2 h-14 w-full rounded-2xl bg-red-600 px-7 text-sm font-black uppercase tracking-wide text-white transition hover:bg-slate-950 sm:mt-0 sm:w-auto">
                                Đăng ký
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Newsletter;
