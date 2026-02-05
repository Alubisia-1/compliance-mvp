import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Shield,
  FileText,
  CheckSquare,
  Clock,
  Building2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Shield className="h-7 w-7 text-blue-600" />
              <span className="font-semibold text-xl">Cynea Compliance</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Get started</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 sm:py-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight">
            Compliance made simple
            <br />
            <span className="text-blue-600">for UK businesses</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            Navigate UK GDPR, PECR, and Companies Act requirements with confidence.
            Get a personalized compliance roadmap in minutes.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/signup">
                Start for free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/privacy">Learn how we protect your data</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">
              Everything you need for compliance
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              From assessment to documentation, we&apos;ve got you covered
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <Building2 className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Companies House Integration</CardTitle>
                <CardDescription>
                  Auto-fill your company details with your registration number
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  We fetch your company information directly from Companies House, including
                  directors and persons with significant control.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Smart Compliance Engine</CardTitle>
                <CardDescription>
                  Automatically determine which regulations apply
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Our engine analyzes your business profile and data practices to identify
                  relevant UK GDPR, PECR, and corporate obligations.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Sparkles className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>AI Document Generation</CardTitle>
                <CardDescription>
                  Generate compliance documents with AI assistance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Create privacy policies, DPIAs, and other documents tailored to your business.
                  Your data stays private - we never share identifiable information with AI.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CheckSquare className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Task Management</CardTitle>
                <CardDescription>
                  Prioritized compliance roadmap
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Get a clear list of what you need to do, prioritized by importance and urgency.
                  Track progress as you complete each requirement.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Clock className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Deadline Alerts</CardTitle>
                <CardDescription>
                  Never miss a compliance deadline
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Receive email alerts for upcoming deadlines, from Companies House filings
                  to data protection reviews.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <FileText className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Document Library</CardTitle>
                <CardDescription>
                  All your compliance docs in one place
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Store, edit, and manage all your compliance documents. Export to PDF or
                  Markdown whenever you need.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Regulations */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">UK regulations covered</h2>
            <p className="mt-4 text-lg text-gray-600">
              We help you comply with the regulations that matter
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-2">UK GDPR & DPA 2018</h3>
              <p className="text-gray-600">
                Data protection requirements for handling personal data, including privacy policies,
                subject access requests, and breach notification.
              </p>
            </div>
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-2">PECR</h3>
              <p className="text-gray-600">
                Privacy and Electronic Communications Regulations covering cookies, marketing emails,
                and electronic communications.
              </p>
            </div>
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-2">Companies Act 2006</h3>
              <p className="text-gray-600">
                Corporate governance including annual accounts, confirmation statements, and
                statutory registers.
              </p>
            </div>
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-2">ECTA 2023</h3>
              <p className="text-gray-600">
                Economic Crime and Corporate Transparency Act requirements for PSC register
                and identity verification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white">Ready to get compliant?</h2>
          <p className="mt-4 text-lg text-blue-100">
            Join UK businesses already using Cynea Compliance. Set up takes just 2 minutes.
          </p>
          <div className="mt-8">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/signup">
                Get started for free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-gray-400" />
              <span className="text-gray-600">Cynea Compliance</span>
            </div>
            <div className="flex gap-6 text-sm text-gray-600">
              <Link href="/privacy" className="hover:text-gray-900">
                Privacy Policy
              </Link>
              <a
                href="https://ico.org.uk"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-900"
              >
                ICO Guidance
              </a>
              <a href="mailto:support@cynea.ai" className="hover:text-gray-900">
                Contact
              </a>
            </div>
          </div>
          <p className="mt-8 text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} Cynea Ltd. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
