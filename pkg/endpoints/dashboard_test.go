/*
Copyright 2026 The Tekton Authors
Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at
		http://www.apache.org/licenses/LICENSE-2.0
Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/

package endpoints

import (
	"errors"
	"testing"

	"github.com/tektoncd/dashboard/pkg/logging"
	"go.uber.org/zap"
	"go.uber.org/zap/zapcore"
	"go.uber.org/zap/zaptest/observer"
	"k8s.io/apimachinery/pkg/runtime"
	"k8s.io/client-go/kubernetes/fake"
	k8stesting "k8s.io/client-go/testing"
)

func TestIsTriggersInstalledLogging(t *testing.T) {
	forbidden := fake.NewClientset()
	forbidden.PrependReactor("get", "configmaps", func(k8stesting.Action) (bool, runtime.Object, error) {
		return true, nil, errors.New("forbidden")
	})

	cases := map[string]struct {
		client *fake.Clientset
		errors int
	}{
		"not installed": {client: fake.NewClientset(), errors: 0},
		"cannot read":   {client: forbidden, errors: 1},
	}
	for name, tc := range cases {
		t.Run(name, func(t *testing.T) {
			core, logs := observer.New(zapcore.DebugLevel)
			previous := logging.Log
			logging.Log = zap.New(core).Sugar()
			defer func() { logging.Log = previous }()

			if IsTriggersInstalled(Resource{K8sClient: tc.client}, "tekton-pipelines") {
				t.Fatal("Triggers reported as installed")
			}
			if got := logs.FilterLevelExact(zapcore.ErrorLevel).Len(); got != tc.errors {
				t.Errorf("error logs: want %d, got %d: %v", tc.errors, got, logs.All())
			}
		})
	}
}
