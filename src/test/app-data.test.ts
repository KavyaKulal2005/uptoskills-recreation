import { describe, it, expect } from 'vitest';
import {
  SAMPLE_JOBS,
  SAMPLE_COMPETITIONS,
  SAMPLE_LEAGUES,
  ARENA_DAILY_PROBLEM,
  LEADERBOARD_USERS,
  TESTIMONIALS,
  SYNTHETIC_INTERN_TASKS,
  SYNTHETIC_ATTENDANCE,
  SYNTHETIC_RATINGS,
  SYNTHETIC_CERTIFICATES
} from '../data/mockData';
import { mockAuthService } from '../services/mockAuthService';

describe('PHASE 3 & 4 — DATA MODELS & AUTH PROTOTYPE', () => {
  it('Sample jobs contain verified captured companies and roles', () => {
    expect(SAMPLE_JOBS.length).toBeGreaterThanOrEqual(6);
    const companies = SAMPLE_JOBS.map(j => j.company);
    expect(companies).toContain('Adecco India Pvt Ltd');
    expect(companies).toContain('Amazon');
    expect(companies).toContain('KLA');
    expect(companies).toContain('UptoSkills');
  });

  it('Competitions list includes sampled hackathons', () => {
    const titles = SAMPLE_COMPETITIONS.map(c => c.title);
    expect(titles.some(t => t.includes('Orbix'))).toBe(true);
    expect(titles.some(t => t.includes('HACKDAY 2.0'))).toBe(true);
    expect(titles.some(t => t.includes('Evil Trust CTF'))).toBe(true);
  });

  it('Leagues include Python, DSA, HTML, and Cyber Defense', () => {
    const ids = SAMPLE_LEAGUES.map(l => l.id);
    expect(ids).toContain('league-python');
    expect(ids).toContain('league-dsa');
    expect(ids).toContain('league-html');
    expect(ids).toContain('league-cyber');
  });

  it('Arena daily problem is correctly configured', () => {
    expect(ARENA_DAILY_PROBLEM.filename).toBe('chirpy_s_number_sequence.py');
    expect(ARENA_DAILY_PROBLEM.xp).toBe(10);
    expect(ARENA_DAILY_PROBLEM.aura).toBe(5);
    expect(ARENA_DAILY_PROBLEM.initialCode).toContain('def chirpy_s_number_sequence');
  });

  it('Top learners leaderboard has recorded ranks', () => {
    expect(LEADERBOARD_USERS.length).toBe(5);
    expect(LEADERBOARD_USERS[0].name).toBe('Srihitha Joga');
    expect(LEADERBOARD_USERS[0].rank).toBe(1);
    expect(LEADERBOARD_USERS[1].name).toBe('Sakshi raghav');
  });

  it('Mock auth service supports role transitions safely', () => {
    const internSession = mockAuthService.loginAs('intern', 'Test Intern');
    expect(internSession.isAuthenticated).toBe(true);
    expect(internSession.role).toBe('intern');
    expect(internSession.internId).toBe('INT-2026-904');

    mockAuthService.logout();
    const guestSession = mockAuthService.getSession();
    expect(guestSession.isAuthenticated).toBe(false);
    expect(guestSession.role).toBe('guest');
  });

  it('Synthetic Interns OS data maintains privacy and validity', () => {
    expect(SYNTHETIC_INTERN_TASKS.length).toBeGreaterThanOrEqual(4);
    expect(SYNTHETIC_CERTIFICATES[0].verificationToken).toBe('v-tok-8921-de-upto');
    expect(SYNTHETIC_RATINGS.length).toBe(4);
    expect(SYNTHETIC_ATTENDANCE.length).toBe(7);
  });
});
