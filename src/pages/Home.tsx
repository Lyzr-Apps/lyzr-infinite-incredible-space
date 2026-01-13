import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Slider } from '@/components/ui/slider'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import {
  Sparkles, Zap, Shield, Globe, ArrowRight, Check, X,
  MessageCircle, Send, Mic, Loader2, ChevronDown, ChevronRight,
  Code, Database, Cpu, Cloud, TrendingUp, Users,
  Lock, Rocket, BarChart, CheckCircle, XCircle,
  Building, DollarSign, Calendar, Mail, Phone,
  ExternalLink, Github, BookOpen, Play
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// Agent IDs from workflow.json
const WEBSITE_GUIDE_AGENT_ID = "6966800d1f8ceefab6312f04"
const LEAD_QUALIFICATION_AGENT_ID = "6966802ae2fc11fb41b45fd0"

// TypeScript interfaces from ACTUAL test response schemas
interface WebsiteGuideResult {
  answer: string
  sources: string[]
  related_topics: string[]
  confidence: number
  suggested_action: string
}

interface LeadQualificationResult {
  qualification_score: number
  qualification_level: string
  recommended_action: string
  contact_created: boolean
  demo_scheduled: boolean
  next_steps: string[]
  summary: string
}

// Chat Message Component
const ChatMessage = ({ role, content, sources, isLoading }: {
  role: 'user' | 'agent',
  content: string,
  sources?: string[],
  isLoading?: boolean
}) => (
  <div className={cn(
    "flex gap-3 mb-4 animate-in fade-in slide-in-from-bottom-2",
    role === 'user' ? 'justify-end' : 'justify-start'
  )}>
    <div className={cn(
      "max-w-[80%] rounded-2xl px-4 py-3",
      role === 'user'
        ? 'bg-gradient-to-br from-violet-600 to-violet-700 text-white'
        : 'bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm text-gray-100'
    )}>
      {isLoading ? (
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Thinking...</span>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
          {sources && sources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-700/30">
              <p className="text-xs text-gray-400 mb-2">Sources:</p>
              <div className="flex flex-wrap gap-1">
                {sources.map((source, i) => (
                  <Badge key={i} variant="outline" className="text-xs bg-gray-900/50 border-gray-600">
                    {source}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  </div>
)

// Floating Chat Widget
const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'agent', content: string, sources?: string[] }>>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const result = await callAIAgent(userMessage, WEBSITE_GUIDE_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const agentResult = result.response.result as WebsiteGuideResult
        setMessages(prev => [...prev, {
          role: 'agent',
          content: agentResult.answer,
          sources: agentResult.sources
        }])
      } else {
        setMessages(prev => [...prev, {
          role: 'agent',
          content: result.response.message || 'Sorry, I encountered an error. Please try again.'
        }])
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'agent',
        content: 'Connection error. Please try again.'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="h-14 w-14 rounded-full bg-gradient-to-br from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 shadow-lg shadow-violet-500/50 animate-pulse"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      )}

      {isOpen && (
        <Card className="w-96 h-[500px] flex flex-col bg-gray-900/95 border-gray-700/50 backdrop-blur-xl shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b border-gray-700/50">
            <div>
              <CardTitle className="text-lg text-white">Chat with Lyzr AI</CardTitle>
              <CardDescription className="text-gray-400 text-xs">Powered by Website Guide Agent</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>

          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="text-center text-gray-500 text-sm mt-8">
                <Sparkles className="w-8 h-8 mx-auto mb-2 text-violet-500" />
                <p>Ask me anything about Lyzr!</p>
                <p className="text-xs mt-1">Features, pricing, use cases, and more</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <ChatMessage key={i} {...msg} />
            ))}
            {loading && <ChatMessage role="agent" content="" isLoading />}
          </ScrollArea>

          <div className="p-4 border-t border-gray-700/50">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about Lyzr..."
                className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500"
                disabled={loading}
              />
              <Button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                size="icon"
                className="bg-violet-600 hover:bg-violet-700"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="border-gray-700 hover:bg-gray-800"
                disabled={loading}
              >
                <Mic className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

// Lead Qualification Modal
const LeadQualificationModal = ({ open, onClose }: { open: boolean, onClose: () => void }) => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'agent', content: string }>>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [qualificationResult, setQualificationResult] = useState<LeadQualificationResult | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: 'agent',
        content: "Hi! I'm here to help you get started with Lyzr. To connect you with the right team, I'd like to learn a bit about your needs. What brings you here today?"
      }])
    }
  }, [open])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const result = await callAIAgent(userMessage, LEAD_QUALIFICATION_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const agentResult = result.response.result as LeadQualificationResult
        setQualificationResult(agentResult)
        setMessages(prev => [...prev, {
          role: 'agent',
          content: agentResult.summary
        }])
      } else {
        setMessages(prev => [...prev, {
          role: 'agent',
          content: result.response.message || 'Sorry, I encountered an error. Please try again.'
        }])
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'agent',
        content: 'Connection error. Please try again.'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] bg-gray-900 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl">Talk to Sales</DialogTitle>
          <DialogDescription className="text-gray-400">
            Let's find the perfect solution for your needs
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <ScrollArea className="h-80 pr-4" ref={scrollRef}>
            {messages.map((msg, i) => (
              <ChatMessage key={i} {...msg} />
            ))}
            {loading && <ChatMessage role="agent" content="" isLoading />}
          </ScrollArea>

          {qualificationResult && (
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm text-white">Qualification Results</CardTitle>
                  <Badge
                    className={cn(
                      "text-xs",
                      qualificationResult.qualification_level === 'high'
                        ? 'bg-green-600'
                        : qualificationResult.qualification_level === 'medium'
                        ? 'bg-yellow-600'
                        : 'bg-gray-600'
                    )}
                  >
                    {qualificationResult.qualification_level.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400">Score:</span>
                  <span className="text-white font-semibold">{qualificationResult.qualification_score}/100</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400">Recommended Action:</span>
                  <Badge variant="outline" className="text-cyan-400 border-cyan-600">
                    {qualificationResult.recommended_action}
                  </Badge>
                </div>
                {qualificationResult.next_steps.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-400 mb-2">Next Steps:</p>
                    <ul className="space-y-1">
                      {qualificationResult.next_steps.map((step, i) => (
                        <li key={i} className="text-sm text-white flex items-start gap-2">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-cyan-400 flex-shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type your response..."
              className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500"
              disabled={loading}
            />
            <Button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="bg-violet-600 hover:bg-violet-700"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Navigation Header
const Navigation = ({ onScrollTo }: { onScrollTo: (id: string) => void }) => {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
      scrolled ? "bg-gray-900/95 backdrop-blur-lg border-b border-gray-800/50" : "bg-transparent"
    )}>
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Lyzr</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => onScrollTo('solutions')} className="text-gray-300 hover:text-white transition-colors text-sm">Solutions</button>
            <button onClick={() => onScrollTo('pricing')} className="text-gray-300 hover:text-white transition-colors text-sm">Pricing</button>
            <button onClick={() => onScrollTo('developers')} className="text-gray-300 hover:text-white transition-colors text-sm">Developers</button>
            <Button variant="outline" size="sm" className="border-gray-700 text-white hover:bg-gray-800">
              Sign In
            </Button>
            <Button size="sm" className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700">
              Start Free
            </Button>
          </div>
        </div>
      </nav>
    </header>
  )
}

// Hero Section
const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center max-w-5xl mx-auto">
          <Badge className="mb-6 bg-violet-600/20 text-violet-300 border-violet-500/30 px-4 py-1">
            <Sparkles className="w-3 h-3 mr-1" />
            Enterprise AI Agents
          </Badge>

          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Build AI Agents That
            <span className="block mt-2 bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              Actually Work
            </span>
          </h1>

          <p className="text-xl text-gray-400 mb-8 max-w-3xl mx-auto">
            Enterprise-grade AI platform for building, deploying, and orchestrating intelligent agents.
            Automate workflows, enhance productivity, and scale with confidence.
          </p>

          <div className="flex items-center justify-center gap-4 mb-16">
            <Button size="lg" className="bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 text-white px-8">
              Start Free
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" className="border-gray-700 text-white hover:bg-gray-800 px-8">
              Book Demo
              <Play className="ml-2 w-4 h-4" />
            </Button>
          </div>

          {/* Live Demo Strip */}
          <Card className="max-w-2xl mx-auto bg-gray-900/50 border-gray-700/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <CardTitle className="text-sm text-white">Live Agent Demo</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-800/50 rounded-lg p-4 font-mono text-sm">
                <div className="flex items-start gap-2 mb-3">
                  <span className="text-cyan-400">User:</span>
                  <span className="text-gray-300">What can Lyzr do for my enterprise?</span>
                </div>
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400 mt-0.5" />
                  <span className="text-gray-300 text-xs leading-relaxed">
                    Lyzr empowers enterprises by automating complex workflows, streamlining processes, and enhancing productivity through advanced AI capabilities...
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

// Value Props Section
const ValuePropsSection = () => {
  const props = [
    {
      icon: Zap,
      title: 'Speed',
      description: 'Deploy AI agents in minutes, not months. Pre-built templates and intuitive workflows accelerate development.',
      color: 'from-yellow-600 to-orange-600'
    },
    {
      icon: Shield,
      title: 'Security',
      description: 'Enterprise-grade security with SOC 2 compliance, data encryption, and granular access controls.',
      color: 'from-cyan-600 to-blue-600'
    },
    {
      icon: TrendingUp,
      title: 'Scale',
      description: 'Handle millions of requests with auto-scaling infrastructure. Reliable performance at any volume.',
      color: 'from-violet-600 to-purple-600'
    }
  ]

  return (
    <section className="py-24 bg-gray-950">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8">
          {props.map((prop, i) => (
            <Card key={i} className="bg-gradient-to-br from-gray-900 to-gray-950 border-gray-800 hover:border-gray-700 transition-all group">
              <CardHeader>
                <div className={cn(
                  "w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 group-hover:scale-110 transition-transform",
                  prop.color
                )}>
                  <prop.icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white text-xl">{prop.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">{prop.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

// Product Showcase Section
const ProductShowcaseSection = () => {
  return (
    <section className="py-24 bg-gradient-to-b from-gray-950 to-gray-900">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">Complete AI Platform</h2>
          <p className="text-gray-400 text-lg">Everything you need to build, deploy, and manage AI agents</p>
        </div>

        <Tabs defaultValue="studio" className="max-w-5xl mx-auto">
          <TabsList className="grid w-full grid-cols-3 bg-gray-800/50 border border-gray-700">
            <TabsTrigger value="studio" className="data-[state=active]:bg-violet-600">
              <Code className="w-4 h-4 mr-2" />
              Agent Studio
            </TabsTrigger>
            <TabsTrigger value="orchestration" className="data-[state=active]:bg-violet-600">
              <Database className="w-4 h-4 mr-2" />
              Orchestration
            </TabsTrigger>
            <TabsTrigger value="deployment" className="data-[state=active]:bg-violet-600">
              <Cloud className="w-4 h-4 mr-2" />
              Deployment
            </TabsTrigger>
          </TabsList>

          <TabsContent value="studio" className="mt-8">
            <Card className="bg-gray-900/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Visual Agent Builder</CardTitle>
                <CardDescription className="text-gray-400">
                  Design AI agents with drag-and-drop simplicity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-950 rounded-lg p-8 border border-gray-800">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-violet-600/20 to-violet-700/20 border border-violet-500/30 rounded-lg p-4">
                      <Users className="w-6 h-6 text-violet-400 mb-2" />
                      <p className="text-sm text-white">Input Node</p>
                    </div>
                    <div className="bg-gradient-to-br from-cyan-600/20 to-cyan-700/20 border border-cyan-500/30 rounded-lg p-4">
                      <Cpu className="w-6 h-6 text-cyan-400 mb-2" />
                      <p className="text-sm text-white">AI Agent</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-600/20 to-green-700/20 border border-green-500/30 rounded-lg p-4">
                      <CheckCircle className="w-6 h-6 text-green-400 mb-2" />
                      <p className="text-sm text-white">Output Node</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orchestration" className="mt-8">
            <Card className="bg-gray-900/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Multi-Agent Workflows</CardTitle>
                <CardDescription className="text-gray-400">
                  Coordinate multiple agents for complex tasks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Research Agent', 'Analysis Agent', 'Recommendation Agent'].map((agent, i) => (
                    <div key={i} className="flex items-center gap-4 bg-gray-950 rounded-lg p-4 border border-gray-800">
                      <div className="w-10 h-10 rounded-lg bg-violet-600/20 flex items-center justify-center">
                        <Cpu className="w-5 h-5 text-violet-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium">{agent}</p>
                        <p className="text-xs text-gray-500">Processing workflow step {i + 1}</p>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deployment" className="mt-8">
            <Card className="bg-gray-900/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Production-Ready Infrastructure</CardTitle>
                <CardDescription className="text-gray-400">
                  Deploy with confidence on enterprise-grade infrastructure
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { label: 'Auto-scaling', value: '99.9% Uptime' },
                    { label: 'Global CDN', value: '<50ms Latency' },
                    { label: 'Load Balancing', value: '1M+ req/sec' },
                    { label: 'Monitoring', value: 'Real-time Alerts' }
                  ].map((metric, i) => (
                    <div key={i} className="bg-gray-950 rounded-lg p-4 border border-gray-800">
                      <p className="text-sm text-gray-500 mb-1">{metric.label}</p>
                      <p className="text-xl font-bold text-white">{metric.value}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}

// Social Proof Section
const SocialProofSection = () => {
  const logos = ['Acme Corp', 'TechStart', 'InnovateCo', 'DataFlow', 'CloudNine', 'NextGen']

  return (
    <section className="py-16 bg-gray-900">
      <div className="container mx-auto px-6">
        <p className="text-center text-gray-500 text-sm mb-8">Trusted by innovative teams worldwide</p>
        <div className="flex items-center justify-center gap-12 flex-wrap">
          {logos.map((logo, i) => (
            <div key={i} className="text-gray-600 font-semibold text-lg hover:text-gray-400 transition-colors">
              {logo}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mt-16">
          <div className="text-center">
            <p className="text-4xl font-bold text-white mb-2">10K+</p>
            <p className="text-sm text-gray-500">Active Agents</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-white mb-2">50M+</p>
            <p className="text-sm text-gray-500">API Calls/month</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-white mb-2">99.9%</p>
            <p className="text-sm text-gray-500">Uptime SLA</p>
          </div>
        </div>
      </div>
    </section>
  )
}

// Use Cases Section
const UseCasesSection = () => {
  const useCases = [
    {
      icon: TrendingUp,
      title: 'Sales Automation',
      description: 'Qualify leads, schedule demos, and follow up automatically',
      color: 'from-green-600 to-emerald-600'
    },
    {
      icon: MessageCircle,
      title: 'Customer Support',
      description: 'Resolve tickets 24/7 with intelligent support agents',
      color: 'from-blue-600 to-cyan-600'
    },
    {
      icon: BarChart,
      title: 'Operations',
      description: 'Automate data entry, reporting, and workflow management',
      color: 'from-purple-600 to-violet-600'
    }
  ]

  return (
    <section className="py-24 bg-gray-950">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">Powering Every Function</h2>
          <p className="text-gray-400 text-lg">AI agents tailored to your industry and use case</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {useCases.map((useCase, i) => (
            <Card key={i} className="bg-gray-900 border-gray-800 hover:border-violet-600/50 transition-all group cursor-pointer">
              <CardHeader>
                <div className={cn(
                  "w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 group-hover:scale-110 transition-transform",
                  useCase.color
                )}>
                  <useCase.icon className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-white text-xl">{useCase.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400 mb-4">{useCase.description}</p>
                <Button variant="ghost" className="text-violet-400 hover:text-violet-300 p-0">
                  Learn more
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

// Solutions Section
const SolutionsSection = () => {
  const [activeFilter, setActiveFilter] = useState('all')

  const solutions = [
    {
      category: 'finance',
      title: 'Financial Services AI',
      description: 'Automate compliance, fraud detection, and customer onboarding',
      metrics: ['50% faster processing', '99% accuracy', '24/7 monitoring']
    },
    {
      category: 'healthcare',
      title: 'Healthcare Intelligence',
      description: 'Patient scheduling, claims processing, and clinical decision support',
      metrics: ['70% admin reduction', 'HIPAA compliant', 'Real-time insights']
    },
    {
      category: 'saas',
      title: 'SaaS Automation',
      description: 'Onboarding, support, and retention workflows for SaaS platforms',
      metrics: ['3x faster onboarding', '90% ticket deflection', 'Seamless integration']
    },
    {
      category: 'ecommerce',
      title: 'E-commerce AI',
      description: 'Product recommendations, inventory management, and customer service',
      metrics: ['35% revenue increase', 'Real-time inventory', 'Personalized shopping']
    }
  ]

  const filteredSolutions = activeFilter === 'all'
    ? solutions
    : solutions.filter(s => s.category === activeFilter)

  return (
    <section id="solutions" className="py-24 bg-gradient-to-b from-gray-900 to-gray-950">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">Industry Solutions</h2>
          <p className="text-gray-400 text-lg">Tailored AI agents for your vertical</p>
        </div>

        <div className="flex items-center justify-center gap-4 mb-12">
          {['all', 'finance', 'healthcare', 'saas', 'ecommerce'].map((filter) => (
            <Button
              key={filter}
              variant={activeFilter === filter ? 'default' : 'outline'}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                activeFilter === filter
                  ? 'bg-violet-600 hover:bg-violet-700'
                  : 'border-gray-700 text-gray-300 hover:bg-gray-800'
              )}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {filteredSolutions.map((solution, i) => (
            <Card key={i} className="bg-gray-900/50 border-gray-800 hover:border-violet-600/50 transition-all">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <Badge className="mb-3 bg-violet-600/20 text-violet-300 border-violet-500/30">
                      {solution.category}
                    </Badge>
                    <CardTitle className="text-white text-xl mb-2">{solution.title}</CardTitle>
                    <CardDescription className="text-gray-400">{solution.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {solution.metrics.map((metric, j) => (
                    <Badge key={j} variant="outline" className="border-gray-700 text-gray-300">
                      <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                      {metric}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

// Pricing Section
const PricingSection = ({ onOpenLeadQualification }: { onOpenLeadQualification: () => void }) => {
  const [roiMonths, setRoiMonths] = useState([6])

  const tiers = [
    {
      name: 'Free',
      price: '$0',
      description: 'Perfect for testing and small projects',
      features: [
        { text: 'Up to 3 agents', included: true },
        { text: '1,000 API calls/month', included: true },
        { text: 'Community support', included: true },
        { text: 'Basic templates', included: true },
        { text: 'Advanced analytics', included: false },
        { text: 'Custom integrations', included: false },
        { text: 'Priority support', included: false }
      ],
      cta: 'Start Free',
      popular: false
    },
    {
      name: 'Pro',
      price: '$99',
      description: 'For growing teams and businesses',
      features: [
        { text: 'Unlimited agents', included: true },
        { text: '100,000 API calls/month', included: true },
        { text: 'Email support', included: true },
        { text: 'Premium templates', included: true },
        { text: 'Advanced analytics', included: true },
        { text: 'Custom integrations', included: true },
        { text: 'Priority support', included: false }
      ],
      cta: 'Start Pro Trial',
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'For large-scale deployments',
      features: [
        { text: 'Unlimited everything', included: true },
        { text: 'Custom API limits', included: true },
        { text: '24/7 dedicated support', included: true },
        { text: 'White-label options', included: true },
        { text: 'Advanced analytics', included: true },
        { text: 'Custom integrations', included: true },
        { text: 'Priority support', included: true }
      ],
      cta: 'Talk to Sales',
      popular: false
    }
  ]

  const faqs = [
    {
      q: 'What counts as an API call?',
      a: 'Each message to an AI agent counts as one API call. This includes both queries and responses.'
    },
    {
      q: 'Can I upgrade or downgrade anytime?',
      a: 'Yes! You can change your plan at any time. Changes take effect immediately, and we prorate any differences.'
    },
    {
      q: 'What integrations are available?',
      a: 'We support 100+ integrations including Slack, HubSpot, Salesforce, Calendly, and more. Custom integrations available on Enterprise.'
    },
    {
      q: 'Is there a free trial for Pro?',
      a: 'Yes! All Pro features are available for 14 days with no credit card required.'
    }
  ]

  return (
    <section id="pricing" className="py-24 bg-gradient-to-b from-gray-950 to-gray-900">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">Simple, Transparent Pricing</h2>
          <p className="text-gray-400 text-lg">Choose the plan that fits your needs</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-20">
          {tiers.map((tier, i) => (
            <Card
              key={i}
              className={cn(
                "relative bg-gray-900 border-gray-800 transition-all",
                tier.popular && "border-violet-600 scale-105 shadow-2xl shadow-violet-600/20"
              )}
            >
              {tier.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-violet-600 to-cyan-600 px-4 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-white text-2xl">{tier.name}</CardTitle>
                <CardDescription className="text-gray-400">{tier.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-5xl font-bold text-white">{tier.price}</span>
                  {tier.price !== 'Custom' && <span className="text-gray-500">/month</span>}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {tier.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-2">
                      {feature.included ? (
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                      ) : (
                        <X className="w-4 h-4 text-gray-600 flex-shrink-0" />
                      )}
                      <span className={cn(
                        "text-sm",
                        feature.included ? "text-gray-300" : "text-gray-600"
                      )}>
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className={cn(
                    "w-full",
                    tier.popular
                      ? "bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700"
                      : "bg-gray-800 hover:bg-gray-700"
                  )}
                  onClick={() => tier.name === 'Enterprise' && onOpenLeadQualification()}
                >
                  {tier.cta}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* ROI Calculator */}
        <Card className="max-w-2xl mx-auto mb-20 bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">ROI Calculator</CardTitle>
            <CardDescription className="text-gray-400">
              See your potential savings with Lyzr
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-white">Time to implement (months)</Label>
                <span className="text-violet-400 font-semibold">{roiMonths[0]} months</span>
              </div>
              <Slider
                value={roiMonths}
                onValueChange={setRoiMonths}
                min={1}
                max={12}
                step={1}
                className="mb-4"
              />
            </div>
            <Separator className="bg-gray-800" />
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-950 rounded-lg p-4 border border-gray-800">
                <p className="text-sm text-gray-500 mb-1">Estimated Savings</p>
                <p className="text-2xl font-bold text-green-400">
                  ${(roiMonths[0] * 5000).toLocaleString()}
                </p>
              </div>
              <div className="bg-gray-950 rounded-lg p-4 border border-gray-800">
                <p className="text-sm text-gray-500 mb-1">Time Saved</p>
                <p className="text-2xl font-bold text-cyan-400">
                  {roiMonths[0] * 40}hrs
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h3 className="text-2xl font-bold text-white mb-8 text-center">Frequently Asked Questions</h3>
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="bg-gray-900/50 border border-gray-800 rounded-lg px-6"
              >
                <AccordionTrigger className="text-white hover:text-violet-400">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-gray-400">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}

// Developers Section
const DevelopersSection = () => {
  const codeExample = `import { LyzrAgent } from '@lyzr/sdk'

const agent = new LyzrAgent({
  apiKey: process.env.LYZR_API_KEY,
  agentId: 'your-agent-id'
})

const response = await agent.chat({
  message: 'What can you help me with?',
  userId: 'user-123'
})

console.log(response.result.answer)`

  return (
    <section id="developers" className="py-24 bg-gray-950">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">Built for Developers</h2>
          <p className="text-gray-400 text-lg">Simple APIs, powerful capabilities</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto mb-12">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Code className="w-5 h-5 text-violet-400" />
                Quick Start
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-950 rounded-lg p-4 font-mono text-sm overflow-x-auto border border-gray-800">
                <pre className="text-gray-300">
                  <code>{codeExample}</code>
                </pre>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" />
                Architecture
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {['REST API', 'WebSocket Streaming', 'Webhook Events', 'SDKs (Python, JS, Go)'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 bg-gray-950 rounded-lg p-3 border border-gray-800">
                    <div className="w-8 h-8 rounded-lg bg-violet-600/20 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-violet-400" />
                    </div>
                    <span className="text-gray-300 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Button variant="outline" className="border-gray-700 text-white hover:bg-gray-800">
            <BookOpen className="w-4 h-4 mr-2" />
            API Documentation
            <ExternalLink className="w-3 h-3 ml-2" />
          </Button>
          <Button variant="outline" className="border-gray-700 text-white hover:bg-gray-800">
            <Github className="w-4 h-4 mr-2" />
            View on GitHub
            <ExternalLink className="w-3 h-3 ml-2" />
          </Button>
          <Button className="bg-violet-600 hover:bg-violet-700">
            <Play className="w-4 h-4 mr-2" />
            Try Playground
          </Button>
        </div>
      </div>
    </section>
  )
}

// CTA Section
const CTASection = ({ onOpenLeadQualification }: { onOpenLeadQualification: () => void }) => {
  return (
    <section className="py-24 bg-gradient-to-br from-violet-900/20 via-gray-900 to-cyan-900/20">
      <div className="container mx-auto px-6">
        <Card className="max-w-4xl mx-auto bg-gradient-to-br from-gray-900 to-gray-950 border-violet-600/50 shadow-2xl shadow-violet-600/20">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-4xl font-bold text-white mb-4">
              Ready to Build the Future?
            </CardTitle>
            <CardDescription className="text-gray-400 text-lg">
              Join thousands of teams building with Lyzr AI agents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-4">
              <Button size="lg" className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 px-8">
                Start Building Free
                <Rocket className="ml-2 w-4 h-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-gray-700 text-white hover:bg-gray-800 px-8"
                onClick={onOpenLeadQualification}
              >
                Talk to Sales
                <MessageCircle className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

// Footer
const Footer = () => {
  return (
    <footer className="py-16 bg-gray-950 border-t border-gray-900">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Lyzr</span>
            </div>
            <p className="text-gray-500 text-sm">
              Enterprise AI platform for building intelligent agents
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2">
              {['Features', 'Pricing', 'Enterprise', 'Integrations'].map((item, i) => (
                <li key={i}>
                  <a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Developers</h4>
            <ul className="space-y-2">
              {['Documentation', 'API Reference', 'SDKs', 'Changelog'].map((item, i) => (
                <li key={i}>
                  <a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              {['About', 'Blog', 'Careers', 'Contact'].map((item, i) => (
                <li key={i}>
                  <a href="#" className="text-gray-500 hover:text-white text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="bg-gray-900 mb-8" />

        <div className="flex items-center justify-between">
          <p className="text-gray-600 text-sm">
            &copy; 2026 Lyzr. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-gray-600 hover:text-white transition-colors">
              <Github className="w-5 h-5" />
            </a>
            <a href="#" className="text-gray-600 hover:text-white transition-colors">
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

// Main Home Component
export default function Home() {
  const [leadQualificationOpen, setLeadQualificationOpen] = useState(false)

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white">
      <Navigation onScrollTo={scrollToSection} />
      <HeroSection />
      <ValuePropsSection />
      <ProductShowcaseSection />
      <SocialProofSection />
      <UseCasesSection />
      <SolutionsSection />
      <PricingSection onOpenLeadQualification={() => setLeadQualificationOpen(true)} />
      <DevelopersSection />
      <CTASection onOpenLeadQualification={() => setLeadQualificationOpen(true)} />
      <Footer />

      {/* Chat Widget - Always available */}
      <ChatWidget />

      {/* Lead Qualification Modal */}
      <LeadQualificationModal
        open={leadQualificationOpen}
        onClose={() => setLeadQualificationOpen(false)}
      />
    </div>
  )
}
