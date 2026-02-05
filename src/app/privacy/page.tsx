import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy - Cynea Compliance',
  description: 'Privacy policy for Cynea Compliance platform',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Button variant="ghost" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to home
            </Link>
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 prose prose-slate max-w-none">
          <h1>Privacy Policy</h1>
          <p className="lead">
            <strong>Last updated:</strong> {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>

          <h2>1. Introduction</h2>
          <p>
            Cynea Ltd (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates the Cynea Compliance platform at
            compliance.cynea.ai. This Privacy Policy explains how we collect, use, disclose, and
            safeguard your information when you use our service.
          </p>
          <p>
            We are committed to protecting your privacy and processing your data in accordance with
            the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.
          </p>

          <h2>2. Data Controller</h2>
          <p>
            Cynea Ltd is the data controller for personal data processed through this platform.
          </p>
          <p>
            <strong>Contact:</strong> privacy@cynea.ai
          </p>

          <h2>3. Information We Collect</h2>
          <h3>3.1 Information You Provide</h3>
          <ul>
            <li><strong>Account Information:</strong> Email address, name, password</li>
            <li><strong>Company Information:</strong> Company registration number, company name, address, employee count, revenue range</li>
            <li><strong>Business Information:</strong> Data handling practices, compliance status, generated documents</li>
          </ul>

          <h3>3.2 Information from Third Parties</h3>
          <ul>
            <li><strong>Companies House:</strong> We fetch public company information including registered address and persons with significant control</li>
          </ul>

          <h3>3.3 Automatically Collected Information</h3>
          <ul>
            <li>IP address and device information</li>
            <li>Browser type and settings</li>
            <li>Usage data and interaction with the platform</li>
          </ul>

          <h2>4. How We Use Your Information</h2>
          <table>
            <thead>
              <tr>
                <th>Purpose</th>
                <th>Lawful Basis</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Providing the compliance platform</td>
                <td>Contract performance</td>
              </tr>
              <tr>
                <td>Determining applicable regulations</td>
                <td>Contract performance</td>
              </tr>
              <tr>
                <td>Generating compliance documents</td>
                <td>Contract performance</td>
              </tr>
              <tr>
                <td>Sending deadline alerts</td>
                <td>Contract performance</td>
              </tr>
              <tr>
                <td>Improving our service</td>
                <td>Legitimate interests</td>
              </tr>
              <tr>
                <td>Responding to enquiries</td>
                <td>Legitimate interests</td>
              </tr>
            </tbody>
          </table>

          <h2>5. Sub-Processors</h2>
          <p>We use the following third-party services to provide our platform:</p>
          <table>
            <thead>
              <tr>
                <th>Provider</th>
                <th>Purpose</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Supabase</td>
                <td>Database and authentication</td>
                <td>EU (London)</td>
              </tr>
              <tr>
                <td>Vercel</td>
                <td>Website hosting</td>
                <td>EU region</td>
              </tr>
              <tr>
                <td>Anthropic (Claude)</td>
                <td>AI document generation</td>
                <td>United States*</td>
              </tr>
              <tr>
                <td>Resend</td>
                <td>Email delivery</td>
                <td>United States*</td>
              </tr>
              <tr>
                <td>Companies House</td>
                <td>Company data lookup</td>
                <td>United Kingdom</td>
              </tr>
            </tbody>
          </table>
          <p>
            <small>* Transfers to the United States are covered by Standard Contractual Clauses and the UK International Data Transfer Agreement.</small>
          </p>

          <h2>6. AI Processing</h2>
          <p>
            We use Anthropic&apos;s Claude AI to help generate compliance documents. When using this feature:
          </p>
          <ul>
            <li>We <strong>never</strong> send your company name, registration number, or address to the AI</li>
            <li>We send only anonymized information about your company type, size, and data practices</li>
            <li>The AI output is used to create document templates that you can customize</li>
            <li>Anthropic does not use your data to train their models</li>
          </ul>

          <h2>7. Data Retention</h2>
          <ul>
            <li><strong>Active accounts:</strong> Data retained for the duration of your account</li>
            <li><strong>Deleted accounts:</strong> All data permanently deleted within 30 days</li>
            <li><strong>Audit logs:</strong> Retained for 7 years for legal compliance</li>
          </ul>

          <h2>8. Your Rights</h2>
          <p>Under UK GDPR, you have the right to:</p>
          <ul>
            <li><strong>Access:</strong> Request a copy of your personal data</li>
            <li><strong>Rectification:</strong> Request correction of inaccurate data</li>
            <li><strong>Erasure:</strong> Request deletion of your data</li>
            <li><strong>Portability:</strong> Receive your data in a portable format</li>
            <li><strong>Objection:</strong> Object to processing based on legitimate interests</li>
            <li><strong>Restriction:</strong> Request limited processing</li>
          </ul>
          <p>
            You can exercise these rights through your account settings (Settings &gt; Data &amp; Privacy) or by contacting us at privacy@cynea.ai.
          </p>

          <h2>9. Cookies</h2>
          <p>We use only essential cookies required for the platform to function:</p>
          <ul>
            <li><strong>Authentication cookies:</strong> To keep you logged in</li>
            <li><strong>Session cookies:</strong> To remember your preferences during a session</li>
          </ul>
          <p>We do not use third-party tracking or advertising cookies.</p>

          <h2>10. Data Security</h2>
          <p>We implement appropriate technical and organisational measures including:</p>
          <ul>
            <li>Encryption in transit (TLS) and at rest</li>
            <li>Access controls and authentication</li>
            <li>Regular security reviews</li>
            <li>Secure development practices</li>
          </ul>

          <h2>11. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of significant
            changes by email and/or a notice on the platform.
          </p>

          <h2>12. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy or wish to exercise your rights:
          </p>
          <p>
            <strong>Email:</strong> privacy@cynea.ai
          </p>

          <h2>13. Complaints</h2>
          <p>
            You have the right to lodge a complaint with the Information Commissioner&apos;s Office (ICO):
          </p>
          <ul>
            <li>Website: <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">www.ico.org.uk</a></li>
            <li>Phone: 0303 123 1113</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
