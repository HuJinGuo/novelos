import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import Home from '../views/Home.vue';
import Running from '../views/Running.vue';
import World from '../views/World.vue';
import Outline from '../views/Outline.vue';
import Writing from '../views/Writing.vue';
import Review from '../views/Review.vue';
import Memory from '../views/Memory.vue';
import Finish from '../views/Finish.vue';

const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        name: 'Home',
        component: Home,
    },
    {
        path: '/running',
        name: 'Running',
        component: Running,
        props: (route) => ({
            scenario: route.query.scenario, // Pass query param 'scenario' as prop
            // batchTasks handled via store now
        }),
    },
    {
        path: '/world',
        name: 'World',
        component: World,
    },
    {
        path: '/outline',
        name: 'Outline',
        component: Outline,
        props: (route) => ({
            activeChapterId: route.query.chapterId  // 使用 chapterId 而不是 activeChapterId
        })
    },
    {
        path: '/writing',
        name: 'Writing',
        component: Writing,
    },
    {
        path: '/review',
        name: 'Review',
        component: Review,
    },
    {
        path: '/memory',
        name: 'Memory',
        component: Memory,
    },
    {
        path: '/finish',
        name: 'Finish',
        component: Finish,
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;
