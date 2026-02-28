import { v4 as uuidv4 } from 'uuid';
import * as dotenv from 'dotenv';
dotenv.config();

import './..config/firebase';
import * as store from '../models/complaintStore';
import { Complaint, Status, Urgency, Department, Category } from '../types';

const randomOf = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const sampleDescriptions: { description: string; location: string; category: Category; department: Department; urgency: Urgency }[] = [
    {
        description: 'Large pothole on main road causing traffic jams and accidents.',
        location: 'MG Road, Ward 12',
        category: 'Roads',
        department: 'PWD Department',
        urgency: 'High',
    },
    {
        description: 'Garbage has not been collected from our street for the last 5 days.',
        location: 'Shastri Nagar, Lane 4',
        category: 'Sanitation',
        department: 'Municipal Sanitation',
        urgency: 'Medium',
    },
    {
        description: 'Frequent power cuts every evening affecting nearby households.',
        location: 'Sector 9, Near Community Hall',
        category: 'Electricity',
        department: 'Electricity Board',
        urgency: 'High',
    },
    {
        description: 'Street light not working near school, area becomes very dark at night.',
        location: 'Govt School Road, Ward 7',
        category: 'Public Safety',
        department: 'Electricity Board',
        urgency: 'Critical',
    },
    {
        description: 'Water supply pressure is very low in the mornings.',
        location: 'Rajiv Chowk, Block B',
        category: 'Water Supply',
        department: 'Water Board',
        urgency: 'Medium',
    },
];

const statusCycle: Status[] = ['Submitted', 'In Progress', 'Resolved', 'Rejected'];

async function main() {
    console.log('Seeding sample complaints into Firestore...');

    const now = Date.now();

    for (let i = 0; i < sampleDescriptions.length; i++) {
        const base = sampleDescriptions[i];
        const createdAt = new Date(now - (i + 1) * 24 * 60 * 60 * 1000).toISOString();
        const status = statusCycle[i % statusCycle.length];

        const complaint: Complaint = {
            id: `CMP-${uuidv4().split('-')[0].toUpperCase()}`,
            description: base.description,
            location: base.location,
            imageUrl: null,
            category: base.category,
            urgency: base.urgency,
            department: base.department,
            estimatedResolution: `${randomOf([2, 3, 5, 7])} days`,
            confidence: 0.9,
            status,
            createdAt,
        };

        await store.create(complaint);
        console.log(`Seeded complaint ${complaint.id} (${complaint.category}, ${complaint.status})`);
    }

    console.log('Done seeding complaints.');
    process.exit(0);
}

main().catch((err) => {
    console.error('Failed to seed complaints:', err);
    process.exit(1);
});

