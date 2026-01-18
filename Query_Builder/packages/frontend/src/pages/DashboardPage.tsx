import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { UserProfile } from '../components/auth/UserProfile';
import { PerformanceDashboard } from '../components/ui/PerformanceDashboard';
import { useAnalytics } from '../hooks/useAnalytics';
import { usePerformanceMonitoring } from '../hooks/usePerformanceMonitoring';
import { Database, FileText, Download, ArrowRight, BarChart3, Activity, Clock, TrendingUp } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const DashboardPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { analytics, trackPageView, getAnalyticsSummary } = useAnalytics();
  const { metrics, getPerformanceSummary } = usePerformanceMonitoring();
  const [showPerformanceDashboard, setShowPerformanceDashboard] = useState(false);

  const analyticsSummary = getAnalyticsSummary();
  const performanceSummary = getPerformanceSummary();

  // Track page view
  useEffect(() => {
    trackPageView('dashboard');
  }, [trackPageView]);

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m`;
    return '< 1m';
  };

  const getPerformanceColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-100';
      case 'fair': return 'text-yellow-600 bg-yellow-100';
      case 'poor': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Build and execute database queries with our visual query builder
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge className={getPerformanceColor(performanceSummary.status)}>
            Performance: {performanceSummary.status.toUpperCase()}
          </Badge>
          <Button
            onClick={() => setShowPerformanceDashboard(!showPerformanceDashboard)}
            variant="outline"
            size="sm"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            {showPerformanceDashboard ? 'Hide' : 'Show'} Analytics
          </Button>
        </div>
      </div>

      {/* Performance Dashboard */}
      {/* {showPerformanceDashboard && (
        <PerformanceDashboard className="mb-6" />
      )} */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Session Analytics Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="w-5 h-5 text-blue-500" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Session Time</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatDuration(analytics.sessionDuration)}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Database className="w-5 h-5 text-green-500" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Queries Run</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {analytics.queryExecutions}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Activity className="w-5 h-5 text-purple-500" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Avg Query Time</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {analytics.averageQueryTime}ms
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-orange-500" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-500">Data Processed</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {analyticsSummary.productivity.dataProcessed}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              to="/query-builder"
              className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow group"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-blue-500 rounded-md flex items-center justify-center">
                      <Database className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Query Builder
                      </dt>
                      <dd className="flex items-center text-lg font-medium text-gray-900">
                        Build Queries
                        <ArrowRight className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                  <span className="text-gray-600">Create visual database queries</span>
                  {analytics.queryBuilds > 0 && (
                    <span className="ml-2 text-blue-600 font-medium">
                      ({analytics.queryBuilds} built this session)
                    </span>
                  )}
                </div>
              </div>
            </Link>

            <Link
              to="/saved-queries"
              className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow group"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-green-500 rounded-md flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Saved Queries
                      </dt>
                      <dd className="flex items-center text-lg font-medium text-gray-900">
                        Manage Queries
                        <ArrowRight className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                  <span className="text-gray-600">Save and reuse your queries</span>
                  {analytics.savedQueries > 0 && (
                    <span className="ml-2 text-green-600 font-medium">
                      ({analytics.savedQueries} saved this session)
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </div>

          {/* Recent Activity & Usage Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Usage Insights */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage Insights</h3>
              <div className="space-y-3">
                {analyticsSummary.usage.mostUsedTable && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Most Used Table:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {analyticsSummary.usage.mostUsedTable.key}
                    </span>
                  </div>
                )}
                
                {analyticsSummary.usage.topFeature && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Top Feature:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {analyticsSummary.usage.topFeature.key}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Avg Complexity:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {analytics.averageQueryComplexity}/10
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Cache Hit Rate:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {Math.round(analytics.cacheHitRate * 100)}%
                  </span>
                </div>

                {analyticsSummary.sessionInfo.eventsPerHour > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Activity Rate:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {analyticsSummary.sessionInfo.eventsPerHour} events/hour
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {/* Performance Summary */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Summary</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Overall Status:</span>
                  <Badge className={getPerformanceColor(performanceSummary.status)} size="sm">
                    {performanceSummary.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Performance Score:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {performanceSummary.score}/100
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Memory Usage:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {Math.round(metrics.estimatedMemoryUsage)} MB
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Active Cache:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {metrics.activeCacheEntries} entries
                  </span>
                </div>

                {analytics.errors.length > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Recent Errors:</span>
                    <span className="text-sm font-medium text-red-600">
                      {analytics.errors.length}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Getting Started */}
          <Card className="p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Getting Started
            </h3>
            <div className="mt-2 max-w-xl text-sm text-gray-500">
              <p>
                Welcome to the Query Builder Platform. Use the navigation above to access different features.
                {analytics.queryExecutions === 0 
                  ? " Start by building your first query!"
                  : ` You've executed ${analytics.queryExecutions} queries this session.`
                }
              </p>
            </div>
            <div className="mt-5 flex items-center space-x-3">
              <Link
                to="/query-builder"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {analytics.queryExecutions === 0 ? 'Start Building Queries' : 'Build Another Query'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              
              {performanceSummary.recommendations.length > 0 && (
                <Button
                  onClick={() => setShowPerformanceDashboard(true)}
                  variant="outline"
                  size="sm"
                >
                  View Performance Tips
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* User Profile */}
          <UserProfile showFullProfile={true} />

          {/* Quick Stats */}
          <Card className="p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Link
                to="/exports"
                className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 bg-purple-100 rounded-md flex items-center justify-center mr-3">
                  <Download className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">Export Data</div>
                  <div className="text-xs text-gray-500">
                    Download query results
                    {analytics.exports > 0 && (
                      <span className="ml-1 text-purple-600">
                        ({analytics.exports} this session)
                      </span>
                    )}
                  </div>
                </div>
              </Link>

              <button
                onClick={() => setShowPerformanceDashboard(!showPerformanceDashboard)}
                className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors w-full text-left"
              >
                <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center mr-3">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">Performance Analytics</div>
                  <div className="text-xs text-gray-500">
                    Monitor app performance
                  </div>
                </div>
              </button>
            </div>
          </Card>

          {/* Performance Recommendations */}
          {performanceSummary.recommendations.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Performance Tips
              </h3>
              <div className="space-y-3">
                {performanceSummary.recommendations.slice(0, 2).map((recommendation, index) => (
                  <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-800">{recommendation}</p>
                  </div>
                ))}
                {performanceSummary.recommendations.length > 2 && (
                  <Button
                    onClick={() => setShowPerformanceDashboard(true)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    View All Recommendations
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};