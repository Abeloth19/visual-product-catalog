import { ReactNode } from 'react'

interface Tab {
  key: string
  label: string
  icon: ReactNode
}

interface TabNavigationProps {
  tabs: Tab[]
  activeTab: string
  onTabChange: (tab: string) => void
}

const TabNavigation = ({ tabs, activeTab, onTabChange }: TabNavigationProps) => {
  return (
    <div className="border-b border-white/10 mb-8">
      <div className="flex space-x-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`
              flex items-center px-6 py-4 font-medium rounded-t-lg relative
              ${activeTab === tab.key
                ? 'text-purple-400 bg-white/5'
                : 'text-gray-400'
              }
            `}
          >
            <span className="mr-3">{tab.icon}</span>
            {tab.label}
            {activeTab === tab.key && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default TabNavigation