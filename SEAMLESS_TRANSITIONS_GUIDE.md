# Seamless Page Transitions Guide

This guide explains how to implement and use seamless page transitions in your Laravel + Inertia + React application.

## Overview

The transition system provides:
- **Smooth page transitions** with Framer Motion
- **Skeleton loading states** for better perceived performance
- **Staggered animations** for lists and grids
- **Customizable transition types** per page
- **Optimized Inertia configuration** for performance

## Components

### 1. PageTransition Component

The main wrapper component that handles page transitions:

```jsx
import { PageTransition } from '@/Components/PageTransition'

// Basic usage
<PageTransition>
  <YourPageContent />
</PageTransition>

// With custom transition type
<PageTransition transitionType="slide">
  <YourPageContent />
</PageTransition>
```

### 2. Transition Types

Available transition types:
- `default` - Fade with slight vertical movement
- `slide` - Slide from right
- `scale` - Scale in/out
- `fade` - Simple fade
- `fast` - Quick transition
- `slow` - Slower transition

### 3. Skeleton Loading Components

Use skeleton loaders for better perceived performance:

```jsx
import { SkeletonCard, SkeletonTable, SkeletonForm, SkeletonList } from '@/Components/SkeletonLoader'

// Card skeleton
<SkeletonCard />

// Table skeleton
<SkeletonTable rows={5} />

// Form skeleton
<SkeletonForm />

// List skeleton
<SkeletonList items={3} />
```

### 4. Loading States

Comprehensive loading states for different page types:

```jsx
import { PageLoadingState, DashboardLoadingState, TableLoadingState } from '@/Components/LoadingStates'

// Generic page loading
<PageLoadingState type="card" />

// Dashboard-specific loading
<DashboardLoadingState />

// Table loading
<TableLoadingState columns={4} rows={5} />
```

## Hooks

### usePageTransition Hook

```jsx
import { usePageTransition } from '@/hooks/useTransitions'

function MyComponent() {
  const { isTransitioning, transitionConfig, component, url } = usePageTransition()
  
  return (
    <div>
      {isTransitioning ? <LoadingState /> : <Content />}
    </div>
  )
}
```

### useStaggerAnimation Hook

For staggered animations in lists:

```jsx
import { useStaggerAnimation } from '@/hooks/useTransitions'

function MyList() {
  const { isVisible, containerVariants, itemVariants } = useStaggerAnimation()
  
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      {items.map(item => (
        <motion.div key={item.id} variants={itemVariants}>
          {item.content}
        </motion.div>
      ))}
    </motion.div>
  )
}
```

### useLoadingState Hook

```jsx
import { useLoadingState } from '@/hooks/useTransitions'

function MyComponent() {
  const { isLoading, showSkeleton } = useLoadingState(loading)
  
  return (
    <div>
      {showSkeleton ? <SkeletonLoader /> : <Content />}
    </div>
  )
}
```

## Configuration

### Page-Specific Transitions

Configure transitions per page in `resources/js/lib/transitions.js`:

```javascript
export const pageTransitions = {
  'Dashboard': 'default',
  'Customers/Index': 'slideLeft',
  'Customers/New': 'slideRight',
  'Auth/Login': 'scale',
  // ... more pages
}
```

### Custom Transition Configs

```javascript
export const transitionConfigs = {
  custom: {
    initial: { opacity: 0, x: -50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 50 },
    transition: {
      type: 'tween',
      ease: 'anticipate',
      duration: 0.5
    }
  }
}
```

## Usage Examples

### 1. Basic Page with Transitions

```jsx
import Layout from '@/Layouts/Layout'
import { motion } from 'framer-motion'
import { useStaggerAnimation } from '@/hooks/useTransitions'

export default function MyPage({ auth }) {
  const { isVisible, containerVariants, itemVariants } = useStaggerAnimation()
  
  return (
    <Layout auth={auth}>
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate={isVisible ? "visible" : "hidden"}
        className="space-y-6"
      >
        <motion.h1 variants={itemVariants} className="text-2xl font-bold">
          Page Title
        </motion.h1>
        
        <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item, index) => (
            <motion.div key={item.id} variants={itemVariants}>
              <Card>{item.content}</Card>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </Layout>
  )
}
```

### 2. Form with Loading States

```jsx
import { useLoadingState } from '@/hooks/useTransitions'
import { SkeletonForm } from '@/Components/SkeletonLoader'

export default function MyForm({ auth, loading }) {
  const { showSkeleton } = useLoadingState(loading)
  
  return (
    <Layout auth={auth}>
      {showSkeleton ? (
        <SkeletonForm />
      ) : (
        <form>
          {/* Form content */}
        </form>
      )}
    </Layout>
  )
}
```

### 3. Table with Staggered Animations

```jsx
import { motion } from 'framer-motion'
import { useStaggerAnimation } from '@/hooks/useTransitions'

export default function MyTable({ auth, data }) {
  const { isVisible, containerVariants, itemVariants } = useStaggerAnimation()
  
  return (
    <Layout auth={auth}>
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate={isVisible ? "visible" : "hidden"}
        className="space-y-4"
      >
        {data.map((row, index) => (
          <motion.div 
            key={row.id} 
            variants={itemVariants}
            className="border rounded-lg p-4"
          >
            {row.content}
          </motion.div>
        ))}
      </motion.div>
    </Layout>
  )
}
```

## CSS Utilities

The system includes CSS utilities for additional animations:

```css
/* Page transitions */
.page-transition { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }

/* Animations */
.fade-in { animation: fadeIn 0.4s ease-out; }
.slide-in-right { animation: slideInRight 0.4s ease-out; }
.slide-in-left { animation: slideInLeft 0.4s ease-out; }
.scale-in { animation: scaleIn 0.4s ease-out; }

/* Loading states */
.shimmer { /* Shimmer effect for loading states */ }
.loading-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }

/* Interactive elements */
.hover-lift:hover { transform: translateY(-2px); }
.transition-smooth { transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
```

## Performance Optimization

### 1. Inertia Configuration

The system is optimized for performance:
- Custom progress bar with reduced delay
- Optimized shared props
- Flash message support
- URL tracking for transitions

### 2. Lazy Loading

Use skeleton loaders while content loads:
```jsx
const [isLoading, setIsLoading] = useState(true)

useEffect(() => {
  // Simulate loading
  const timer = setTimeout(() => setIsLoading(false), 1000)
  return () => clearTimeout(timer)
}, [])

return (
  <div>
    {isLoading ? <SkeletonLoader /> : <ActualContent />}
  </div>
)
```

### 3. Staggered Animations

For better performance with large lists:
```jsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1, // Adjust based on performance needs
      delayChildren: 0.1
    }
  }
}
```

## Best Practices

1. **Use appropriate transition types** for different page types
2. **Implement skeleton loading** for better perceived performance
3. **Stagger animations** for lists and grids
4. **Keep transitions subtle** - avoid overwhelming animations
5. **Test performance** with large datasets
6. **Use CSS transitions** for simple hover effects
7. **Combine with loading states** for optimal UX

## Troubleshooting

### Common Issues

1. **Transitions not working**: Check if framer-motion is properly installed
2. **Performance issues**: Reduce stagger delays or use simpler transitions
3. **Layout shifts**: Ensure consistent sizing between skeleton and content
4. **Animation conflicts**: Use different transition types for different elements

### Debug Mode

Enable debug mode to see transition states:
```jsx
const { isTransitioning, transitionConfig } = usePageTransition()
console.log('Transitioning:', isTransitioning, 'Config:', transitionConfig)
```

This system provides a comprehensive foundation for smooth, professional page transitions in your Laravel + Inertia + React application.
