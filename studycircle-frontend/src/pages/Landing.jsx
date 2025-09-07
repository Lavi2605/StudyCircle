import React from 'react'
import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-pink-50" />
        <div className="relative max-w-6xl mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
              Organize learning with your circle
            </h1>
            <p className="mt-4 text-gray-600 md:text-lg">
              Create groups, manage tasks, share resources, and collaborate in real time.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="px-5 py-3 rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 transition">Get Started</Link>
              <Link to="/login" className="px-5 py-3 rounded-lg bg-white border shadow-sm hover:bg-gray-50 transition">I already have an account</Link>
            </div>
            {/* Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4 text-center">
              <div className="p-3 rounded-lg bg-white/70 backdrop-blur">
                <div className="text-2xl font-bold animate-pulse">1k+</div>
                <div className="text-xs text-gray-500">Active Groups</div>
              </div>
              <div className="p-3 rounded-lg bg-white/70 backdrop-blur">
                <div className="text-2xl font-bold animate-pulse">15k+</div>
                <div className="text-xs text-gray-500">Tasks Managed</div>
              </div>
              <div className="p-3 rounded-lg bg-white/70 backdrop-blur">
                <div className="text-2xl font-bold animate-pulse">50k+</div>
                <div className="text-xs text-gray-500">Resources Shared</div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -top-6 -left-6 w-40 h-40 bg-blue-200 rounded-full blur-3xl opacity-40" />
            <div className="absolute -bottom-8 -right-10 w-48 h-48 bg-pink-200 rounded-full blur-3xl opacity-40" />
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border">
              <img
                src="https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?q=80&w=1600&auto=format&fit=crop"
                alt="Students collaborating"
                className="w-full h-80 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-center">Everything your group needs</h2>
        <p className="text-center text-gray-600 mt-2">Simple, fast, and collaborative.</p>
        <div className="mt-10 grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white shadow hover:shadow-md transition">
            <div className="text-xl font-semibold">Kanban Tasks</div>
            <p className="mt-2 text-gray-600">Plan work with drag-and-drop boards and status updates.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white shadow hover:shadow-md transition">
            <div className="text-xl font-semibold">Shared Resources</div>
            <p className="mt-2 text-gray-600">Store links and files; everything searchable with smart tags.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white shadow hover:shadow-md transition">
            <div className="text-xl font-semibold">Live Chat</div>
            <p className="mt-2 text-gray-600">Discuss topics, share updates, and keep everyone aligned.</p>
          </div>
        </div>
      </section>

      {/* Showcase */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-2 gap-6 items-center">
          <img className="rounded-2xl shadow-lg border" src="https://images.unsplash.com/photo-1529078155058-5d716f45d604?q=80&w=1600&auto=format&fit=crop" alt="Group work" />
          <div>
            <h3 className="text-2xl font-bold">Built for classrooms, clubs, and teams</h3>
            <p className="mt-3 text-gray-600">Create private circles for courses, coding cohorts, exam prep, or research groups. Keep progress transparent and momentum high.</p>
            <ul className="mt-4 text-gray-700 list-disc list-inside space-y-1">
              <li>Create and join via invite codes</li>
              <li>Track who is doing what, and when</li>
              <li>Share study material, notes, and recordings</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-14 text-center">
          <h3 className="text-3xl md:text-4xl font-bold">Start your StudyCircle today</h3>
          <p className="mt-2 text-white/90">Sign up free and invite your group in minutes.</p>
          <div className="mt-6">
            <Link to="/signup" className="px-6 py-3 bg-white text-indigo-700 font-medium rounded-lg shadow hover:shadow-md">Create a free account</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
