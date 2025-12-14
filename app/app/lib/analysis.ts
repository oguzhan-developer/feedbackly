import * as cheerio from 'cheerio';

interface AnalysisResult {
  overallScore: {
    clarity: number;
    trust: number;
    ux: number;
    conversion: number;
  };
  biggestProblems: string[];
  actionableChecklist: {
    what: string;
    why: string;
    example: string;
  }[];
  aiRewriteSuggestions: {
    headline: string;
    cta: string;
  };
  busyFounderSummary: string;
}

interface AnalysisContext {
  goal: string;
  audience: string;
  platform: string;
}

// Simple rule-based analysis engine
export async function analyzeWebsite(url: string, context: AnalysisContext): Promise<AnalysisResult> {
  const scores = {
    clarity: 0,
    trust: 0,
    ux: 5, // Default score
    conversion: 0,
  };
  const problems: string[] = [];
  const checklist: { what: string; why: string; example: string }[] = [];

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch website: ${response.statusText}`);
    }
    const html = await response.text();
    const $ = cheerio.load(html);

    // 1. Clarity: Check for a clear H1
    const h1 = $('h1').first().text().trim();
    if (h1 && h1.length > 10 && h1.length < 90) {
      scores.clarity = 8;
    } else {
      scores.clarity = 4;
      problems.push("The main headline (H1) is either missing, too short, or too long.");
      checklist.push({
        what: "Write a clear and concise headline.",
        why: "Your headline is the first thing users read. It must quickly explain what your site is about.",
        example: "Instead of 'Welcome', try 'The Best Tool for Managing Your Tasks'.",
      });
    }

    // 2. Conversion: Check for a primary Call-to-Action (CTA)
    const primaryCta = $('a[href*="contact"], button:contains("Sign Up"), a:contains("Book a Call")').first();
    if (primaryCta.length > 0) {
      scores.conversion = 7;
    } else {
      scores.conversion = 3;
      problems.push("No clear primary Call-to-Action (CTA) was found above the fold.");
       checklist.push({
        what: "Add a prominent Call-to-Action button.",
        why: "You need to guide users to the most important action, like signing up or contacting you.",
        example: "Add a 'Book a Free Demo' or 'Get Started' button in your navigation or header.",
      });
    }

    // 3. Trust: Check for social proof or contact info
    const socialProof = $('a[href*="twitter"], a[href*="linkedin"], a:contains("Testimonials")').first();
     if (socialProof.length > 0) {
      scores.trust = 8;
    } else {
      scores.trust = 4;
      problems.push("Could not find social proof elements like testimonials or links to social media.");
      checklist.push({
        what: "Add social proof to build credibility.",
        why: "Users are more likely to trust a business that has positive reviews or an active social presence.",
        example: "Include customer testimonials or links to your company's LinkedIn or Twitter profiles.",
      });
    }

    // 4. Context: Check if the content is tailored to the audience
    const audienceKeywords = context.audience.split(' ');
    const bodyText = $('body').text().toLowerCase();
    const audienceMentions = audienceKeywords.filter(keyword => bodyText.includes(keyword.toLowerCase()));

    if (audienceMentions.length / audienceKeywords.length > 0.5) {
        scores.clarity += 1; // Bonus point for targeted messaging
    } else {
        problems.push(`Messaging may not be targeted to your audience (${context.audience}).`);
        checklist.push({
            what: "Tailor your website copy to your target audience.",
            why: `Speaking directly to the needs and language of your audience (${context.audience}) builds a stronger connection.`,
            example: `If your audience is 'B2B founders', use language that resonates with them, like 'scale your business' or 'increase MRR'.`,
        });
    }

    // 5. Context: Check if the CTA aligns with the goal
    if (context.goal.toLowerCase().includes('lead') && !primaryCta.text().toLowerCase().includes('contact')) {
        scores.conversion -= 1;
        problems.push(`The primary CTA does not seem to align with your goal of '${context.goal}'.`);
        checklist.push({
            what: "Ensure your main CTA drives your primary business goal.",
            why: `Your CTA should be a clear next step for the user that aligns with what you want them to do ('${context.goal}').`,
            example: `For a goal of 'getting leads', a CTA like 'Contact Sales' or 'Get a Quote' is more direct.`,
        });
    }


  } catch (error) {
    console.error("Analysis failed:", error);
    problems.push("Failed to fetch or analyze the website. The URL may be invalid or the site may be blocking crawlers.");
    // Return a default error state
    return {
       overallScore: { clarity: 1, trust: 1, ux: 1, conversion: 1 },
       biggestProblems: problems,
       actionableChecklist: [],
       aiRewriteSuggestions: { headline: "", cta: "" },
       busyFounderSummary: "The analysis could not be completed. Please ensure the URL is correct and publicly accessible.",
    };
  }

  return {
    overallScore: scores,
    biggestProblems: problems.slice(0, 3), // Show top 3
    actionableChecklist: checklist,
    aiRewriteSuggestions: {
      headline: "AI Suggestion: A Clearer Headline About Your Value",
      cta: "AI Suggestion: A Stronger Call to Action",
    },
    busyFounderSummary: `Based on a quick analysis, focus on these areas: ${problems.join(', ')}. Addressing these could significantly improve user experience and conversions.`,
  };
}